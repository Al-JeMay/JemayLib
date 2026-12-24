# DateRangePicker — design

Date: 2026-12-24. Status: approved in conversation.

## Why

jemaylib needs a date range picker, with the behaviour of the range filter the author built earlier on MUI X Pro.
The author does not use an MUI X Pro licence, so the picker is built on MUI's free (MIT) tier and customised for ranges,
rather than hand-built from scratch or taken from another library. The earlier component is a behaviour reference
only; no code is copied from it.

## Goals

- Pick a start and an end date on one calendar: first click sets the start, second click sets the end.
- Days between start and end are highlighted; while only the start is chosen, the days up to the hovered day are
  previewed.
- Quick picks: Today, 1 week, 1 month, 1 year, Reset. A footer shows "Selected: N" (days, inclusive).
- `minDate` / `maxDate`, weeks start on Monday, display format (default `DD MMMM YYYY`), placeholder, error message.
- Apps that use jemaylib never install or set up MUI themselves.

## Non-goals (v1)

- Time zones (dates are date-only strings, so only "today" would depend on one).
- Typing dates into the field; two months side by side; drag to change a range.
- Following the consumer app's MUI theme.

## Approaches considered

| Approach                                       | Trade-off                                                        | Decision           |
| ---------------------------------------------- | ---------------------------------------------------------------- | ------------------ |
| MUI X Pro `DateRangePicker` + licence key      | Range built in, but needs a paid licence per developer           | Rejected           |
| Headless library (React Aria) + Tailwind       | Range built in, but a different library from the MUI the author wants | Rejected by author |
| MUI free `DateCalendar` with a custom day slot | We write the two-click range logic and the highlight             | **Chosen**         |

## Design

### Packaging

- `@mui/material`, `@mui/x-date-pickers`, `@emotion/react`, `@emotion/styled` and `dayjs` are **dependencies** of
  jemaylib, so `npm install jemaylib` brings them in. Only `react` / `react-dom` stay peer dependencies.
- They are external in the Vite and dts builds, so they are not copied into jemaylib's files.
- The picker has its own entry point, `jemaylib/date-range-picker`, so an app that only imports `Button` never
  loads MUI code.

### API

```ts
interface DateRangeValue { start: string | null; end: string | null } // 'YYYY-MM-DD'

interface DateRangePreset { label: string; getValue: () => DateRangeValue }

interface DateRangePickerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  dataId: string                     // required, rendered as data-id on the root
  value?: DateRangeValue             // controlled
  defaultValue?: DateRangeValue      // uncontrolled
  onChange?: (value: DateRangeValue) => void // a full range, or { start: null, end: null } on Reset
  minDate?: string
  maxDate?: string
  format?: string                    // dayjs format for the field, default 'DD MMMM YYYY'
  placeholder?: string               // default 'Select a date period'
  presets?: DateRangePreset[]        // default: Today, 1 week, 1 month, 1 year, Reset; [] hides the list
  labels?: Partial<DateRangePickerLabels> // text of the built-in presets, heading and footer
  error?: string                     // message under the field; also marks the field invalid
  disabled?: boolean
}
```

### Behaviour

- The field is a `<button>` showing the formatted range or the placeholder; it opens an MUI `Popover`.
- The popover holds the presets list, a `DateCalendar` and the footer. The calendar is wrapped in its own
  `LocalizationProvider` (`AdapterDayjs`, locale `en-gb` for Monday weeks), so the app needs no provider.
- The range state reaches each day cell through React context, not `slotProps`, so no `any` cast is needed.
- `onChange` fires only for a complete range or Reset. Closing the popover half-way drops the unfinished pick.
- Picking an end before the start swaps them. Choosing a full range or a preset closes the popover.

### Styling

- Parts jemaylib owns (field, panel, presets, footer, error) use `jm:` Tailwind classes in
  `DateRangePicker.variants.ts`.
- MUI's day cells are styled through `sx` with the `--jm-*` variables, because Tailwind classes on MUI elements lose
  to MUI's own styles unless the app turns on MUI's CSS layers. New token: `--color-range-bg`.

### Ids

Root `data-id={dataId}`; parts get `${dataId}-field`, `-panel`, `-calendar`, `-day`, `-preset-<index>`, `-footer`,
`-error`.

## Left to the builder

File split inside the component folder (a `DateRangePicker.utils.ts` for the pure range helpers), story list, and
exact Tailwind classes, within docs/CODING_STANDARDS.md.
