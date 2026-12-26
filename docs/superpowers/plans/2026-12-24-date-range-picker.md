# DateRangePicker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `DateRangePicker` to jemaylib, built on MUI's free `DateCalendar` with custom range selection, shipped
from its own entry point `jemaylib/date-range-picker`.

**Architecture:** Pure range helpers (dayjs) in `DateRangePicker.utils.ts`; the component renders a Tailwind-styled
field button that opens an MUI `Popover` with presets, a `DateCalendar` whose `day` slot reads range state from
React context, and a footer. MUI, emotion and dayjs are normal dependencies, external in the build.

**Tech Stack:** React 18/19, TypeScript 7, `@mui/material` 9, `@mui/x-date-pickers` 9 (MIT), dayjs, Tailwind v4
(`jm` prefix), cva, Vite 8 library mode, rolldown-plugin-dts, Vitest + Testing Library, Storybook 11.

**Spec:** `docs/superpowers/specs/2026-12-24-date-range-picker-design.md`

## Global Constraints

- Required `dataId: string`, rendered as `data-id` on the root; parts use `${dataId}-field`, `-panel`, `-calendar`,
  `-day`, `-preset-<index>`, `-footer`, `-error`.
- Values are `'YYYY-MM-DD'` strings: `{ start: string | null; end: string | null }`.
- Default format `DD MMMM YYYY`; default placeholder `Select a date period`; range separator `–` (en dash).
- Default labels: `today: 'Today'`, `oneWeek: '1 Week'`, `oneMonth: '1 Month'`, `oneYear: '1 Year'`,
  `reset: 'Reset'`, `selected: 'Selected'`, `presetsHeading: 'Select'`, `dialog: 'Choose a date range'`.
- MUI, emotion, dayjs in `dependencies`; only react/react-dom are peers. No MUI X Pro. No `any`. No dayjs plugins
  (no global `dayjs.extend`). Named exports only. Every Tailwind class has the `jm:` prefix.
- `src/index.ts` must not import the picker; `dist/jemaylib.js` must contain no `@mui` import.

## Review Focus

- Parent changes `value` after mount → the field shows the new range (Task 2 test `follows a changed value`).
- Popover closed half-way (Escape after one click) → no `onChange`, the old range is still shown on reopen (Task 2).
- A preset reaching past `minDate`/`maxDate` → the range is clamped to the limits (Task 1 `clampRange`, Task 2).
- An invalid or empty date string in `value` → treated as no date, placeholder shown, no crash (Task 1 `toDay`).
- Same day clicked twice → a one-day range, footer `Selected: 1` (Task 1 `nextRange`, `countDays`).

---

### Task 1: Dependencies, types and range helpers

**Files:**

- Modify: `package.json` (dependencies)
- Create: `src/components/DateRangePicker/DateRangePicker.types.ts`
- Create: `src/components/DateRangePicker/DateRangePicker.utils.ts`
- Test: `src/components/DateRangePicker/DateRangePicker.utils.test.ts`

**Interfaces:**

- Produces (types): `DateRangeValue`, `DateRangePreset { label: string; getValue: () => DateRangeValue }`,
  `DateRangePickerLabels` (keys as in Global Constraints), `DateRangePickerProps` (as in the spec),
  `DraftRange { start: Dayjs | null; end: Dayjs | null }`.
- Produces (utils): `ISO_FORMAT = 'YYYY-MM-DD'`, `DEFAULT_LABELS: DateRangePickerLabels`,
  `toDay(iso: string | null | undefined): Dayjs | null`, `toIso(day: Dayjs | null): string | null`,
  `nextRange(draft: DraftRange, clicked: Dayjs): { draft: DraftRange; complete: boolean }`,
  `isInRange(day: Dayjs, a: Dayjs | null, b: Dayjs | null): boolean` (inclusive, order-free),
  `countDays(draft: DraftRange): number`, `formatRange(value: DateRangeValue, format: string): string | null`,
  `clampRange(value: DateRangeValue, minDate?: string, maxDate?: string): DateRangeValue`,
  `defaultPresets(labels: DateRangePickerLabels, today?: Dayjs): DateRangePreset[]`.

- [ ] **Step 1:** `npm install @mui/material @mui/x-date-pickers @emotion/react @emotion/styled dayjs` (saved to
      `dependencies`).
- [ ] **Step 2: Write the failing tests** — `toDay('2026-12-24')` is that day; `toDay('')`, `toDay('2026-13-45')`,
      `toDay(null)` are `null`. `nextRange`: empty + click 10 → start 10, `complete: false`; start 10 + click 20 → 10–20
      complete; start 10 + click 5 → 5–10 complete; full range + click 15 → start 15, end null; start 10 + click 10 →
      10–10 complete. `isInRange(15, 20, 10)` true, `(25, 10, 20)` false. `countDays`: 10–10 → 1, 1 Dec–24 Dec → 24,
      empty → 0, start only → 1. `formatRange({ start: '2026-12-01', end: '2026-12-24' }, 'DD MMMM YYYY')` →
      `'01 December 2026 – 24 December 2026'`; empty → `null`. `clampRange({ start: '2025-12-24', end: '2026-12-24' },
'2026-06-01', '2026-12-01')` → `{ start: '2026-06-01', end: '2026-12-01' }`. `defaultPresets(DEFAULT_LABELS,
dayjs('2026-12-24'))` values: Today 24–24, 1 Week 2026-12-17–24, 1 Month 2026-11-24–2026-12-24, 1 Year
      2025-12-24–2026-12-24, Reset nulls.
- [ ] **Step 3:** Run `npx vitest run src/components/DateRangePicker/DateRangePicker.utils.test.ts` → FAIL (module missing).
- [ ] **Step 4:** Implement types and utils. `toDay` parses strictly: `dayjs(iso, …)` is not used (needs a plugin);
      instead match `/^\d{4}-\d{2}-\d{2}$/`, build with `dayjs(iso)` and reject when `toIso(result) !== iso`.
- [ ] **Step 5:** Run the same test → PASS. Run `npm run typecheck` → no errors.
- [ ] **Step 6: Commit** `feat(date-range-picker): add range helpers and types`.

### Task 2: The component

**Files:**

- Create: `src/components/DateRangePicker/DateRangePicker.variants.ts`, `DateRangePicker.tsx`, `index.ts`
- Modify: `src/styles/index.css` (add `--color-range-bg: #e0e7ff;`)
- Test: `src/components/DateRangePicker/DateRangePicker.test.tsx`

**Interfaces:**

- Consumes: everything Task 1 produces.
- Produces: `export function DateRangePicker(props: DateRangePickerProps): JSX.Element`; `index.ts` re-exports
  `DateRangePicker`, `defaultPresets` and the public types (`DateRangeValue`, `DateRangePreset`,
  `DateRangePickerLabels`, `DateRangePickerProps`).

- [ ] **Step 1: Write the failing tests** (userEvent; fake only `Date` at 2026-12-24 with
      `vi.useFakeTimers({ toFake: ['Date'] })`): shows placeholder; `data-id` on root; formats a value and a custom
      `format`; click opens dialog `Choose a date range` with a grid and the five presets; clicking days 10 then 20 calls
      `onChange({ start: '2026-12-10', end: '2026-12-20' })` and closes; 20 then 10 gives the same; footer reads
      `Selected: 1` after one click; preset `Today` → `onChange({ start: '2026-12-24', end: '2026-12-24' })`; `Reset` →
      nulls; `minDate="2026-12-05"` disables day 4; a `1 Year` preset with `minDate="2026-06-01"` gives start
      `2026-06-01`; Escape after one click → no `onChange`, field still shows the old range; `follows a changed value`
      via `rerender`; uncontrolled `defaultValue` updates the field after a pick; `error` shows text, sets
      `aria-invalid` and `aria-describedby`; `disabled` → field disabled, does not open; consumer `className` on root.
- [ ] **Step 2:** Run the test file → FAIL.
- [ ] **Step 3:** Implement. Field: `<button type="button" aria-haspopup="dialog" aria-expanded>` with an inline
      calendar SVG (`aria-hidden`). Popover: MUI `Popover` anchored bottom-left, paper gets `role="dialog"`,
      `aria-label={labels.dialog}` and `data-id={dataId}-panel`. Calendar: `LocalizationProvider` (`AdapterDayjs`,
      `adapterLocale="en-gb"`, `import 'dayjs/locale/en-gb'`) + `DateCalendar` with `value={draft.end ?? draft.start}`,
      `referenceDate` = start or today, `minDate`/`maxDate`, `showDaysOutsideCurrentMonth`, `slots={{ day: RangeDay }}`.
      `RangeDay` reads `{ draft, hover, setHover, dataId }` from a context, sets `selected` on start/end, and styles
      in-range days through `sx` with `var(--jm-color-range-bg)`, selected with `var(--jm-color-primary)`.
- [ ] **Step 4:** Run the test file → PASS; `npm run typecheck` and `npm run lint` clean.
- [ ] **Step 5: Commit** `feat(date-range-picker): add DateRangePicker component`.

### Task 3: Entry point and packaging

**Files:**

- Create: `src/date-range-picker.ts` (imports `./styles/index.css`, re-exports `./components/DateRangePicker/index`)
- Modify: `vite.config.ts`, `rolldown.dts.config.ts`, `package.json` (`exports["./date-range-picker"]`)

- [ ] **Step 1:** Vite: `entry: { jemaylib: 'src/index.ts', 'date-range-picker': 'src/date-range-picker.ts' }`,
      `fileName: (_format, name) => \`${name}.js\``, externals add `/^@mui\//`, `/^@emotion\//`, `/^dayjs($|\/)/`.
dts: `input: ['src/index.ts', 'src/date-range-picker.ts']`, same externals.
- [ ] **Step 2:** `npm run build` → `dist/jemaylib.js`, `dist/date-range-picker.js`, `dist/style.css`,
      `dist/index.d.ts`, `dist/date-range-picker.d.ts` exist; `grep -c "@mui" dist/jemaylib.js` → 0;
      `dist/date-range-picker.js` imports `@mui/x-date-pickers/...` (not inlined).
- [ ] **Step 3:** `npm run check:package` → passes for both entry points.
- [ ] **Step 4: Commit** `build: ship DateRangePicker from jemaylib/date-range-picker`.

### Task 4: Stories, docs, changeset, full checks

**Files:**

- Create: `src/components/DateRangePicker/DateRangePicker.stories.tsx`, `.changeset/<name>.md` (minor)
- Modify: `docs/CODING_STANDARDS.md` (stack rows for MUI X `/mui/mui-x` and dayjs `/iamkun/dayjs`; MUI free tier rule;
  `sx` exception for MUI internals), `docs/GUIDE.md` (using the picker), `README.md`, `src/docs/Introduction.mdx`

- [ ] **Step 1:** Stories `Components/DateRangePicker`: Default, WithValue, MinMax, CustomPresets, NoPresets,
      WithError, Disabled.
- [ ] **Step 2:** Docs edits as listed; changeset: minor, "Add DateRangePicker (jemaylib/date-range-picker)".
- [ ] **Step 3:** `npm run format`, `lint`, `typecheck`, `test`, `build`, `check:package`, `build-storybook` → all pass.
- [ ] **Step 4:** Open the stories in Storybook and check the Accessibility panel shows no violations.
- [ ] **Step 5: Commit** `docs: document DateRangePicker and add changeset`.
