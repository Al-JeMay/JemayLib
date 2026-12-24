# jemaylib guide

How to add components, how a release reaches npm, and how people use the library.

- Repository: https://github.com/Al-JeMay/JemayLib
- Package on npm: `jemaylib` (npm names are always lowercase)
- Storybook: https://al-jemay.github.io/JemayLib/

## How it fits together

```
 you                         GitHub (Al-JeMay/JemayLib)                       the world
 ───                         ──────────────────────────                       ─────────
 clone, branch, code  ──▶  pull request ──▶ CI checks it (ci.yml)
                                │
                           merge to main ──▶ Storybook rebuilt ───────────▶  al-jemay.github.io/JemayLib
                                │            (storybook.yml)
                                ▼
                    bot opens "Version Packages" PR
                         (release.yml)
                                │
                           merge that PR ──▶ build + npm publish ─────────▶  npm install jemaylib
                                             + git tag + GitHub release
```

Pushing code to `main` does **not** publish to npm by itself. A release only happens when a change carries a
**changeset** (a small file that says "patch", "minor" or "major" and what changed) and you merge the
"Version Packages" pull request that the bot opens. So you decide when a new version goes out.

---

## Part 1: Add or change a component

Yes, you clone the repo and update it, through a branch and a pull request. Someone without write access
forks the repo first and opens the pull request from their fork; the steps are the same.

### One-time setup on your machine

You need Node.js 24 or later and git.

```bash
git clone https://github.com/Al-JeMay/JemayLib.git
cd JemayLib
npm install
npm run storybook      # opens http://localhost:6006
```

### Steps for a new component

This example adds a `Card` component.

1. **Make a branch**

   ```bash
   git checkout main
   git pull
   git checkout -b feat/card
   ```

2. **Copy an existing component as a template.** `Badge` is the smallest one.

   ```
   src/components/Card/
     Card.tsx           the component
     Card.types.ts      the props, with a required dataId
     Card.variants.ts   the Tailwind classes, in a cva() call
     Card.stories.tsx   the Storybook stories
     Card.test.tsx      the tests
     index.ts           re-exports Card and its types
   ```

3. **Write the props**, starting with the required `dataId`:

   ```ts
   // Card.types.ts
   import type { HTMLAttributes } from 'react'

   export interface CardProps extends HTMLAttributes<HTMLDivElement> {
     /** Required. Rendered as the `data-id` attribute, so tests and analytics can find this element. */
     dataId: string
     /** Adds a shadow under the card. */
     elevated?: boolean
   }
   ```

4. **Write the classes.** Every class starts with `jm:`.

   ```ts
   // Card.variants.ts
   import { cva } from 'class-variance-authority'

   export const cardVariants = /* @__PURE__ */ cva('jm:rounded-md jm:border jm:border-border jm:bg-surface jm:p-4', {
     variants: { elevated: { true: 'jm:shadow-md', false: '' } },
     defaultVariants: { elevated: false },
   })
   ```

5. **Write the component.** Put `dataId` on the root element and merge `className` last.

   ```tsx
   // Card.tsx
   import { cx } from 'class-variance-authority'
   import type { CardProps } from './Card.types'
   import { cardVariants } from './Card.variants'

   /** A box that groups related content. */
   export function Card({ dataId, elevated, className, ...rest }: CardProps) {
     return <div data-id={dataId} className={cx(cardVariants({ elevated }), className)} {...rest} />
   }
   ```

6. **Export it** from `src/components/Card/index.ts` and from [src/index.ts](../src/index.ts):

   ```ts
   export * from './components/Card/index'
   ```

   A component built on MUI gets its own entry point instead, such as `jemaylib/date-range-picker`. The
   coding standards list the files to touch ("Components built on MUI").

7. **Add stories and tests**, then look at the component in Storybook (`npm run storybook`). Open the
   **Accessibility** panel and fix anything it reports.

8. **Run every check.** CI runs the same ones, so a pull request that fails here will fail there too.

   ```bash
   npm run format
   npm run lint
   npm run typecheck
   npm test
   npm run build
   npm run check:package
   ```

9. **Add a changeset**, so the change is released:

   ```bash
   npm run changeset
   ```

   Choose **minor** for a new component or prop, **patch** for a fix, **major** for anything that breaks
   existing users (a removed or renamed prop, a changed default). Write one line about the change; it goes in
   the changelog. Commit the new file in `.changeset/` with your code.

10. **Push and open a pull request**

    ```bash
    git add .
    git commit -m "feat: add Card component"
    git push -u origin feat/card
    ```

    Open the pull request on GitHub. CI runs. When it is green, merge it.

### Changing an existing component

Same steps, from step 1. Only the changeset type differs: if an existing user's code could break or look
different after upgrading, it is **major**.

---

## Part 2: Release and deploy

### Every release, after the one-time setup

1. Merge a pull request that has a changeset.
2. Within a minute, the release workflow opens or updates a pull request called **"Version Packages"**.
   It raises the version in `package.json` and writes `CHANGELOG.md`.
3. Merge "Version Packages" when you want to release. The workflow then builds the package, publishes it to
   npm, pushes a git tag such as `v0.2.0` and creates a GitHub release.

Storybook is rebuilt and published to GitHub Pages on every push to `main`, so it always shows the latest code.

No npm password or token is stored anywhere. GitHub proves to npm which repository and workflow is publishing
(npm "trusted publishing").

### One-time setup (do this once, in this order)

1. **Create an npm account** at https://www.npmjs.com/signup and turn on two-factor authentication.

2. **Publish the first version from your machine.** npm only lets you set up trusted publishing on a package
   that already exists, so version 0.1.0 goes out by hand, once:

   ```bash
   npm login
   npm run build
   npm publish
   ```

3. **Connect npm to GitHub.** On npmjs.com open **Packages → jemaylib → Settings → Trusted publishing**,
   choose **GitHub Actions**, and enter:

   | Field             | Value               |
   | ----------------- | ------------------- |
   | Organization/user | `Al-JeMay`          |
   | Repository        | `JemayLib`          |
   | Workflow filename | `release.yml`       |
   | Allowed actions   | allow `npm publish` |

   The next release must happen within 2 days, or the connection expires and has to be created again.
   Then, under **Publishing access**, choose "Require two-factor authentication and disallow tokens", so only the
   workflow can publish.

4. **Let the workflow open pull requests.** In the GitHub repo open **Settings → Actions → General →
   Workflow permissions** and tick **Allow GitHub Actions to create and approve pull requests**.

5. **Turn on GitHub Pages.** In **Settings → Pages**, set **Source** to **GitHub Actions**. GitHub Pages
   needs either a **public** repository or a paid GitHub plan (Pro) for a private one.

6. **Decide public or private.** The repository is private today. Making it public gives you free GitHub Pages
   and lets npm show provenance (a verified link from each version to the commit and workflow that built it).
   Nothing secret is in the repository, so public is the usual choice for an open-source library.

---

## Part 3: How people use the library

### Install

```bash
npm install jemaylib
```

They install the whole package. npm also installs MUI, emotion and dayjs, which the DateRangePicker is built on,
so nobody installs or sets up MUI by hand. They then import only the components they use, and their bundler
(Vite, webpack, Next.js) leaves the others out of their app. An app that imports only from `jemaylib` never loads
MUI; the picker comes from its own entry point, `jemaylib/date-range-picker`.

### Use a Button

```tsx
// 1. Once, in the app's entry file (main.tsx, _app.tsx, app/layout.tsx...)
import 'jemaylib/style.css'

// 2. Wherever a button is needed
import { Button } from 'jemaylib'

export function SaveBar() {
  return (
    <Button dataId="save-bar-save" variant="primary" size="md" onClick={() => console.log('saved')}>
      Save
    </Button>
  )
}
```

The app does not need Tailwind. The stylesheet is already compiled, every class starts with `jm:`, and it does
not reset any global styles, so it sits alongside the app's own CSS, Tailwind or MUI without clashing.

TypeScript users get the prop types automatically; their editor shows each prop and its description.

### Use the DateRangePicker

```tsx
import { useState } from 'react'
import { DateRangePicker, type DateRangeValue } from 'jemaylib/date-range-picker'

export function ReportFilter() {
  const [range, setRange] = useState<DateRangeValue>({ start: null, end: null })

  return (
    <DateRangePicker
      dataId="report-filter-dates"
      label="Report period"
      value={range}
      onChange={setRange} // gets { start: '2026-12-01', end: '2026-12-24' }, or nulls after Reset
      minDate="2020-01-01"
      maxDate="2026-12-31"
    />
  )
}
```

Dates go in and out as `'YYYY-MM-DD'` strings, so the app needs no date library. The first click on the calendar
picks the start and the second picks the end. Quick picks (Today, 1 Week, 1 Month, 1 Year, Reset) sit beside it;
pass `presets` to replace them and `labels` to translate the built-in text. The app needs no MUI
`ThemeProvider` or `LocalizationProvider`: the picker sets up its own, and weeks start on Monday. It works in
Next.js App Router pages too (it is marked `'use client'`). Its pop-up panel is attached to the end of the page,
so set `--jm-*` overrides for it on `:root`.

### Change the look

Every colour, radius and font is a CSS variable starting with `--jm-`. Overriding one changes every component:

```css
:root {
  --jm-color-primary: #0d9488;
  --jm-color-primary-hover: #0f766e;
}
```

A one-off change goes through `className`, which is applied after the library's classes:

```tsx
<Button dataId="wide-save" className="my-wide-button">
  Save
</Button>
```

### See every component (Storybook)

- **Online:** https://al-jemay.github.io/JemayLib/ (after step 5 of the one-time setup). Each component has a
  **Docs** page with its props table and live examples; **Controls** lets you change props and see the result.
- **On your machine:** clone the repo, `npm install`, `npm run storybook`, then open http://localhost:6006.

### Upgrade

```bash
npm install jemaylib@latest
```

Versions follow semantic versioning: a **patch** (0.1.0 → 0.1.1) or **minor** (0.1.0 → 0.2.0) release
is safe to take. A **major** release (1.x → 2.0) can break code; its changelog entry on the GitHub releases page
says what to change.

---

## Part 4: Rules for developers

The full rules are in [CODING_STANDARDS.md](CODING_STANDARDS.md). The ones a pull request is checked against:

| Rule                                                                                                        | Checked by                                         |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Components are TypeScript (`.tsx`), `strict` mode, no `any`                                                 | `npm run typecheck`, `npm run lint`                |
| Every component has a **required** `dataId` prop, rendered as `data-id`                                     | TypeScript, a test in every component, review      |
| One folder per component: `X.tsx`, `X.types.ts`, `X.variants.ts`, `X.stories.tsx`, `X.test.tsx`, `index.ts` | review                                             |
| Tailwind classes start with `jm:` and live in the `cva()` call in `X.variants.ts`                           | review (an unprefixed class silently does nothing) |
| Use theme tokens (`jm:bg-primary`), not raw colours                                                         | review                                             |
| No global styles and no Tailwind preflight                                                                  | review                                             |
| Use the native HTML element; buttons default to `type="button"`; visible focus style                        | Storybook a11y panel, review                       |
| Stories for each variant; no a11y violations                                                                | Storybook a11y panel                               |
| Tests query by role or text, use `userEvent`, and cover `data-id`                                           | `npm test`, review                                 |
| Code is formatted by Prettier, which also sorts Tailwind classes                                            | `npm run format:check`                             |
| A changeset with every change to the published package                                                      | review; the release won't happen without it        |
| Never edit `version` by hand or run `npm publish` after the first release                                   | review                                             |

Before writing code that uses a library in this stack, look up its current docs on Context7; the coding
standards list the Context7 link for each one. Claude Code reads [CLAUDE.md](../CLAUDE.md), which tells it to do
the same.
