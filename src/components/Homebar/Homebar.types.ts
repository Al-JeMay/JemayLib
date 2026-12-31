import type { HTMLAttributes, MouseEvent, ReactNode } from 'react'

/** The link at the top of the Homebar, such as your portal's home page. */
export interface HomebarHome {
  /** Tooltip and accessible name. */
  label: string
  href: string
  /** Without it, the label's first letter is shown. Draw it with `currentColor` so it follows hover and focus. */
  icon?: ReactNode
}

/** One product or app in the Homebar. */
export interface HomebarProduct {
  /** Unique among the products. Used in the `data-id`: `<dataId>-product-<id>`. */
  id: string
  /** Tooltip and accessible name. */
  label: string
  /** Without it, the label's first letter is shown. Draw it with `currentColor` so it follows hover and focus. */
  icon?: ReactNode
  /** Where the product lives. With `href` the product is a link; without it but with `onClick`, a button. */
  href?: string
  /** Called when the product is clicked. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** Marks the product the user is in. It is highlighted, and screen readers hear "current page". */
  current?: boolean
}

/** The signed-in user, shown on the avatar button and in the user panel. */
export interface HomebarUser {
  name: string
  /** A second line in the user panel, such as "Last login 31 Dec 2026". */
  detail?: string
  /** A photo for the avatar. The initials show instead when it is missing or fails to load. */
  avatarUrl?: string
}

/** An extra button at the bottom of the Homebar, such as Help, and the panel it opens. */
export interface HomebarPanel {
  /** Unique among the panels. `'user'` is taken by the user panel, so a panel with that id is ignored. */
  id: string
  /** Button name, tooltip and panel heading. */
  label: string
  icon: ReactNode
  /** What the panel shows. */
  content: ReactNode
}

/** Every piece of built-in text, so the Homebar can be translated. */
export interface HomebarLabels {
  /** Accessible name of the `<nav>` that holds the home and product links. */
  products: string
  /** Accessible name of the user panel. */
  account: string
  /** Text of the log-out button. */
  logOut: string
}

/** What `renderLink` receives. Spread it onto your router's link component. Same shape as Navbar's. */
export interface HomebarLinkProps {
  href: string
  className: string
  children: ReactNode
  'data-id': string
  'aria-current'?: 'page'
  'aria-label'?: string
  title?: string
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void
}

export interface HomebarProps extends HTMLAttributes<HTMLDivElement> {
  /** Required. Rendered as the `data-id` attribute, so tests and analytics can find this element. */
  dataId: string
  /** The link at the top. */
  home?: HomebarHome
  /** The products under the home link. */
  products?: HomebarProduct[]
  /** The signed-in user. */
  user: HomebarUser
  /** Called when the user clicks Log out. The button is shown only when this is set. */
  onLogout?: () => void
  /** Extra buttons above the avatar, each opening its own panel. */
  panels?: HomebarPanel[]
  /** The open panel, when the parent controls it: `'user'`, a panel id, or `null` for none. */
  openPanel?: string | null
  /** The panel open at the start, when the Homebar keeps its own state. Defaults to none. */
  defaultOpenPanel?: string | null
  /** Called when the Homebar asks to open a panel (its id, or `'user'`) or to close it (`null`). */
  onOpenPanelChange?: (id: string | null) => void
  /** Renders the home and product links. Defaults to a plain `<a>`; pass your router's link component. */
  renderLink?: (props: HomebarLinkProps) => ReactNode
  /** Replaces any of the built-in texts. */
  labels?: Partial<HomebarLabels>
}
