# Homebar — design

Date: 2026-12-31. Status: approved in conversation.

## Why

jemaylib has a Navbar for the pages of one app. The author's work library (helix-plus-ui-lib) pairs its Navbar with a
Homebar: a narrow bar on the far left that switches between products and holds the user's account and help. jemaylib
gets the same pair, as a reference for future projects. The helix-plus Homebar is a behaviour reference only: no code,
Ideagen wording ("Ideagen Home"), Ideagen icons or Helix colours are copied.

## Goals

- A 72 px bar, full height of its parent: a home link and one icon per product at the top; the user's avatar and any
  extra panel buttons (such as Help) at the bottom.
- The current product is highlighted and marked `aria-current="page"`.
- The avatar opens a user panel: large avatar, name, a detail line (such as the last login) and a Log out button.
  Each extra button opens a panel with the app's own content.
- One panel at a time; clicking the open panel's button again closes it. Escape or a click outside closes it.
- A tab shape joins the active bottom button to its panel.
- Works beside the Navbar: in the page layout, not fixed to the screen.

## Non-goals

- A focus trap (the panel is non-modal), an i18n library, fixed positioning, an exported Avatar component.

## Approaches considered

| Approach                                     | Trade-off                                                     | Decision   |
| -------------------------------------------- | ------------------------------------------------------------- | ---------- |
| Port the helix-plus component onto MUI       | Ideagen code in a public MIT package; pulls MUI into the core | Rejected   |
| Tailwind-only component written from scratch | We write the panel and tab shape ourselves                    | **Chosen** |
| Bar fixed to the screen (as helix-plus does) | Fits one page layout; fights any other                        | Rejected   |

## API

```ts
interface HomebarProduct {
  id: string
  label: string // tooltip and accessible name
  icon?: ReactNode // without it, the label's first letter
  href?: string // a link; without it and with onClick, a button
  onClick?: (event: MouseEvent<HTMLElement>) => void
  current?: boolean // highlighted, aria-current="page"
}

interface HomebarPanel {
  id: string // must not be 'user', which is the user panel
  label: string // button name, tooltip and panel heading
  icon: ReactNode
  content: ReactNode
}

interface HomebarProps extends HTMLAttributes<HTMLDivElement> {
  dataId: string
  home?: { label: string; href: string; icon?: ReactNode }
  products?: HomebarProduct[]
  user: { name: string; detail?: string; avatarUrl?: string }
  onLogout?: () => void // the Log out button shows only when this is set
  panels?: HomebarPanel[]
  openPanel?: string | null // controlled: 'user', a panel id, or null
  defaultOpenPanel?: string | null
  onOpenPanelChange?: (id: string | null) => void
  renderLink?: (props: HomebarLinkProps) => ReactNode // same shape as Navbar's
  labels?: Partial<{ products: string; account: string; logOut: string }>
}
```

## Behaviour

- The root is a `<div>`; the home and product links sit in a `<nav aria-label="Products">`.
- Bottom buttons have `aria-expanded` and `aria-controls`. A panel is a non-modal `role="dialog"` named by its label
  (the user panel by `labels.account`). Opening a panel by click moves focus to the panel; Escape closes it and moves
  focus back to its button if focus was inside the Homebar. A click outside closes it without moving focus. A home or
  product link click closes any open panel.
- The panel opens over the page beside the bar (it never pushes content). Its width is 336 px including the bar.

## Styling

- New tokens: `--color-rail` (bar), `--color-rail-panel` (panel and active tab), `--color-on-rail` (text and icons).
  Indigo by default, re-themed by overriding `--jm-color-rail` and the others.
- Items are 40 px circles with a 2 px border in `on-rail`; hover tints them, current and active invert them. Icons
  should draw with `currentColor` so they follow.
- Focus: `outline` with `outline-offset` in `on-rail` (Tailwind v4 has no ring offset).
- The tab: a pill behind the active button from 8 px to the bar's edge, with two 24 px concave corners drawn with a
  `radial-gradient` background.

## Ids

Root `dataId`; `-home`, `-product-<id>`, `-button-user`, `-button-<panel id>`, `-panel-user`, `-panel-<panel id>`,
`-logout`.

## Left to the builder

Exact classes, the initials helper (`Homebar.utils.ts`), story list, within docs/CODING_STANDARDS.md.
