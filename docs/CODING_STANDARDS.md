# Coding standards

The rules every component in jemaylib follows. Pull requests that break a **must** rule are not merged.

## The stack

| Area               | Tool                                          | Current docs (Context7)                                                                                                                                          |
| ------------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language           | TypeScript 7, `strict`                        | [/microsoft/typescript-website](https://context7.com/microsoft/typescript-website)                                                                               |
| UI                 | React 18 and 19 (peer dependency)             | [/reactjs/react.dev](https://context7.com/reactjs/react.dev)                                                                                                     |
| Styling            | Tailwind CSS v4, prefix `jm`                  | [/tailwindlabs/tailwindcss.com](https://context7.com/tailwindlabs/tailwindcss.com)                                                                               |
| Variants           | class-variance-authority (`cva`)              | [/joe-bell/cva](https://context7.com/joe-bell/cva)                                                                                                               |
| Preview and docs   | Storybook (React + Vite), CSF factories       | [/storybookjs/storybook](https://context7.com/storybookjs/storybook)                                                                                             |
| Build              | Vite library mode, rolldown-plugin-dts        | [/websites/vite_dev](https://context7.com/websites/vite_dev)                                                                                                     |
| Tests              | Vitest, Testing Library, jest-dom, user-event | [/vitest-dev/vitest](https://context7.com/vitest-dev/vitest), [/testing-library/testing-library-docs](https://context7.com/testing-library/testing-library-docs) |
| Versions, releases | Changesets, npm trusted publishing            | [/changesets/changesets](https://context7.com/changesets/changesets), [/websites/npmjs](https://context7.com/websites/npmjs)                                     |
| Date picking       | MUI X Date Pickers (free, MIT), Material UI   | [/mui/mui-x](https://context7.com/mui/mui-x), [/mui/material-ui](https://context7.com/mui/material-ui)                                                           |
| Dates              | Day.js                                        | [/iamkun/dayjs](https://context7.com/iamkun/dayjs)                                                                                                               |

Look the API up in these docs before using it; do not rely on memory or old blog posts. Claude Code reads
this table too (see [CLAUDE.md](../CLAUDE.md)) and queries Context7 with these IDs.

## Components

### Folder layout (must)

One folder per component, named in PascalCase, with these files:

```
src/components/Button/
  Button.tsx           the component
  Button.types.ts      props interface and union types, each prop documented with /** */
  Button.variants.ts   the cva() call with every Tailwind class the component uses
  Button.stories.tsx   Storybook stories
  Button.test.tsx      Vitest + Testing Library tests
  index.ts             re-exports the component and its public types
```

A component with logic worth testing on its own may add `X.utils.ts` and `X.utils.test.ts` (see DateRangePicker).

Then export the folder from [src/index.ts](../src/index.ts). Anything not exported there is private. A component
built on MUI is the exception: it gets its own entry point (see "Components built on MUI" below).

### `dataId` (must)

Every component takes a **required** `dataId: string` prop and renders it as the `data-id` attribute on its root
element. Tests, end-to-end scripts and analytics find elements by `data-id`, so it must never be optional.

```tsx
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Required. Rendered as the `data-id` attribute, so tests and analytics can find this element. */
  dataId: string
}

export function Badge({ dataId, ...rest }: BadgeProps) {
  return <span data-id={dataId} {...rest} />
}
```

Every component's tests include a "renders dataId as the data-id attribute" test.

### TypeScript (must)

- Components are `.tsx`; no `.js`/`.jsx` files in `src`.
- No `any`. Use `unknown` and narrow it.
- Use `import type` for type-only imports (`verbatimModuleSyntax` is on, and oxlint enforces it).
- Props extend the matching HTML attributes (`ButtonHTMLAttributes<HTMLButtonElement>`), and the rest props are
  spread onto the root element, so consumers can pass `aria-*`, `id`, event handlers and so on.
- Use named exports only. No default exports from component files.
- Components that wrap a single DOM element forward their ref (`forwardRef`), because React 18 is still supported.

### Styling with Tailwind (must)

- Write every utility with the `jm:` prefix: `jm:bg-primary`, `jm:hover:bg-primary-hover`. Unprefixed
  classes are not generated and will silently do nothing.
- Put classes in the component's `*.variants.ts` file with `cva()`, not inline in JSX, except for one-off
  classes on inner elements.
- Use theme tokens (`jm:bg-primary`, `jm:text-danger-fg`) instead of raw colours (`jm:bg-[#4f46e5]`). Add a new token
  to the `@theme` block in [src/styles/index.css](../src/styles/index.css) when one is missing.
- Do not add Tailwind's preflight or any global selector (`body`, `*`, `h1`). The library must not change the
  consumer's page outside its own components.
- Always merge the consumer's `className` last: `cx(buttonVariants({ variant }), className)`.
- Prettier sorts the classes (prettier-plugin-tailwindcss, including inside `cva()` and `cx()`). Do not sort by hand.

### Components built on MUI (must)

Simple components are Tailwind only. A complex widget, such as a date picker, may build on MUI instead of
reinventing it.

- Use only MUI's free, MIT-licensed packages (`@mui/material`, `@mui/x-date-pickers`). Never MUI X Pro or Premium,
  or any package that needs a licence key.
- MUI, emotion and dayjs are `dependencies`, not peer dependencies, so `npm install jemaylib` installs them and
  apps never have to. Keep them in the `external` lists of [vite.config.ts](../vite.config.ts) and
  [rolldown.dts.config.ts](../rolldown.dts.config.ts), so they are not copied into jemaylib's files.
- The component gets its own entry point: `src/<name>.ts`, a second `build.lib.entry`, a second dts `input` and
  an `exports["./<name>"]` entry in package.json. Never export it from `src/index.ts`, so an app that only uses
  `Button` never loads MUI.
- Style jemaylib's own elements with Tailwind in `*.variants.ts`. Style MUI's elements with `sx` and the `--jm-*`
  variables, because Tailwind utilities lose to MUI's styles unless the app turns on MUI's CSS layers.
- Wrap MUI's providers (`LocalizationProvider`, `ThemeProvider`) inside the component, so apps need no setup.
- Write deep imports with their file extension (`dayjs/locale/en-gb.js`). Node and server renderers cannot
  resolve them otherwise; `npm run check:package` renders every entry point through Node to catch this.
- An entry point that uses hooks starts with `'use client'`, added as a build `banner` in vite.config.ts
  (a directive in the source is dropped by the bundler), so Next.js App Router can import it.
- Add every required peer of an MUI package to `dependencies` (for example `@mui/system`), or pnpm and Yarn
  PnP users hit missing-module errors. `npm run check:package` checks this too.
- Point older TypeScript setups at the entry's types with `typesVersions` in package.json.

### Accessibility (must)

- Use the native element when there is one (`<button>`, not a clickable `<div>`).
- A `<button>` defaults to `type="button"`.
- Every interactive state needs a visible `focus-visible` style.
- The Storybook a11y panel (WCAG 2.1 A and AA) must show no violations for any story.

### Stories (must)

- Title is `Components/<Name>`.
- One story per variant that changes how the component looks, plus one story showing all sizes or tones together.
- Pass a `dataId` in the meta `args`, and a unique `dataId` to each element in `render` stories.

### Tests (must)

- Query by role or text the way a user would (`getByRole('button', { name: 'Save' })`), not by class.
- Cover: renders, `data-id`, default props, each variant's effect, consumer `className` kept, events, disabled.
- Use `userEvent`, not `fireEvent`.

## Releases

- Every pull request that changes the published package adds a changeset: `npm run changeset`.
  Pick **patch** for fixes, **minor** for new components or props, **major** for anything that breaks a consumer
  (a removed or renamed prop, a changed default, a renamed token).
- Never edit the `version` in package.json by hand, and never run `npm publish` locally after the first release.
  The release workflow publishes.

## Before you open a pull request

```bash
npm run format
npm run lint
npm run typecheck
npm test
npm run build
npm run check:package
```

CI runs the same commands and fails the pull request if any of them fails.
