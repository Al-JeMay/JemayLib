# jemaylib

A React component library in TypeScript, styled with Tailwind CSS v4 (prefix `jm`), previewed in Storybook and
published to npm as `jemaylib`.

Follow [docs/CODING_STANDARDS.md](docs/CODING_STANDARDS.md) for every change. The rules people forget most:

- Every component has a **required** `dataId: string` prop rendered as `data-id` on its root element.
- Every Tailwind class carries the `jm:` prefix and lives in the component's `*.variants.ts` `cva()` call.
- One folder per component: `X.tsx`, `X.types.ts`, `X.variants.ts`, `X.stories.tsx`, `X.test.tsx`, `index.ts`.
- A change to the published package needs a changeset (`npm run changeset`).
- MUI's free tier only, never MUI X Pro. A component built on MUI gets its own entry point (like
  `jemaylib/date-range-picker`) and MUI stays in `dependencies`, so apps never install it themselves.

Before you write code that uses a library in this stack, query Context7 with the library IDs in the
"The stack" table of the coding standards. Do not rely on memory: Tailwind v4, Storybook CSF factories,
Vite 8 and TypeScript 7 all differ from older versions.

Check your work with `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.
