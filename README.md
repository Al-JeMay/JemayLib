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

| Component | Props                                                                                                             |
| --------- | ----------------------------------------------------------------------------------------------------------------- |
| `Button`  | `variant` primary, secondary, ghost · `size` sm, md, lg · `fullWidth` · `startIcon` · `endIcon`                   |
| `Badge`   | `tone` neutral, info, success, warning, danger                                                                    |
| `Navbar`  | `items` · `expanded` / `defaultExpanded` · `overlay` · `searchable` · `renderLink` · `labels`                     |
| `Homebar` | `home` · `products` · `user` · `onLogout` · `panels` · `openPanel` / `defaultOpenPanel` · `renderLink` · `labels` |

`Navbar` is a side navigation bar. Collapsed, it shows one icon per top-level entry; expanded, it shows the labels,
and groups open to show the links inside them, to any depth. With `overlay`, the expanded Navbar opens over the page
and closes on an outside click, Escape or a link click; without it, it pushes the content aside. Give it a parent
with a height:

```tsx
import { Link } from 'react-router'
import { Navbar, type NavbarItem } from 'jemaylib'

const menu: NavbarItem[] = [
  { id: 'home', label: 'Home', href: '/', icon: <HomeIcon /> },
  {
    id: 'reports',
    label: 'Reports',
    icon: <ChartIcon />,
    items: [{ id: 'monthly', label: 'Monthly report', href: '/reports/monthly', active: true }],
  },
]

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Navbar dataId="main-nav" items={menu} searchable renderLink={({ href, ...props }) => <Link to={href} {...props} />} />
      <main>{children}</main>
    </div>
  )
}
```

`Homebar` is a narrow bar on the far left that switches between products. At the bottom it holds the user's avatar,
which opens a panel with their name and a Log out button, and any extra buttons, such as Help, that open a panel of
their own. A panel opens over the page and closes on Escape, an outside click or a product link click. Put it
before the Navbar, in a parent with a height:

```tsx
import { Homebar, Navbar } from 'jemaylib'

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Homebar
        dataId="homebar"
        home={{ label: 'Home', href: '/', icon: <HomeIcon /> }}
        products={[
          { id: 'documents', label: 'Documents', href: '/documents', icon: <FileIcon />, current: true },
          { id: 'audits', label: 'Audits', href: 'https://audits.example.com', icon: <ClipboardIcon /> },
        ]}
        user={{ name: 'Jamie Rivera', detail: 'Last login 31 Dec 2026' }}
        onLogout={logOut}
        panels={[{ id: 'help', label: 'Help', icon: <HelpIcon />, content: <HelpLinks /> }]}
      />
      <Navbar dataId="main-nav" items={menu} />
      <main>{children}</main>
    </div>
  )
}
```

Draw icons with `currentColor`, so they follow the Homebar's colours. Re-theme it with `--jm-color-rail`,
`--jm-color-rail-panel` and `--jm-color-on-rail`.

While a panel is open the Homebar sits at `z-index: 50`, so a later page element with a higher `z-index` covers it.
The panel is a non-modal `<dialog open>`: close it through `openPanel`, not with `dialog.close()` or a
`<form method="dialog">` in the content, or the Homebar will still think it is open.

`DateRangePicker` comes from its own entry point, built on MUI's free date pickers. npm installs MUI for you, and
apps that don't import the picker never load it:

```tsx
import { useState } from 'react'
import { DateRangePicker, type DateRangeValue } from 'jemaylib/date-range-picker'

export function ReportFilter() {
  const [range, setRange] = useState<DateRangeValue>({ start: null, end: null })
  return <DateRangePicker dataId="report-dates" value={range} onChange={setRange} minDate="2020-01-01" />
}
```

Props: `value` / `defaultValue` and `onChange` (`{ start, end }` as `'YYYY-MM-DD'`) · `label` · `minDate` ·
`maxDate` · `format` · `placeholder` · `presets` · `labels` · `error` · `disabled`.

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
