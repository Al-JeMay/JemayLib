# jemaylib

A small React component library written in TypeScript and styled with Tailwind CSS v4.
It works in any React 18 or 19 app, with or without Tailwind or MUI in that app.

- **Storybook (live preview and docs):** https://al-jemay.github.io/JemayLib/
- **npm:** https://www.npmjs.com/package/jemaylib

## Install

```bash
npm install jemaylib
```

## Use

```tsx
// Once, in your app's entry file (main.tsx, _app.tsx, layout.tsx...)
import 'jemaylib/style.css'

// Anywhere
import { Badge, Button } from 'jemaylib'

export function Toolbar() {
  return (
    <>
      <Button dataId="toolbar-save" onClick={() => console.log('saved')}>
        Save
      </Button>
      <Badge dataId="toolbar-status" tone="success">
        Active
      </Badge>
    </>
  )
}
```

Every component needs a `dataId`, which it renders as the `data-id` attribute.

## Components

| Component | Props                                                                                           |
| --------- | ----------------------------------------------------------------------------------------------- |
| `Button`  | `variant` primary, secondary, ghost · `size` sm, md, lg · `fullWidth` · `startIcon` · `endIcon` |
| `Badge`   | `tone` neutral, info, success, warning, danger                                                  |

## Theme

Override any `--jm-*` variable, on `:root` or on a wrapper element:

```css
:root {
  --jm-color-primary: #0d9488;
  --jm-color-primary-hover: #0f766e;
}
```

## Work on the library

See [docs/GUIDE.md](docs/GUIDE.md) for adding components, releasing and the one-time setup, and
[docs/CODING_STANDARDS.md](docs/CODING_STANDARDS.md) for the rules every component follows.

```bash
npm install
npm run storybook   # http://localhost:6006
```

## License

MIT
