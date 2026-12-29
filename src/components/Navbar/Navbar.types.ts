import type { HTMLAttributes, MouseEvent, ReactNode } from 'react'

/** One entry in the Navbar: a link, or a group that opens to show more entries. */
export interface NavbarItem {
  /** Unique within the whole menu. Used in the `data-id` of the entry: `<dataId>-item-<id>`. */
  id: string
  /** Text shown when the Navbar is expanded, and the entry's name for screen readers when it is collapsed. */
  label: string
  /** Icon shown in the collapsed bar. Only top-level entries show one; without it the bar shows the label's first letter. */
  icon?: ReactNode
  /** Where the entry goes. An entry with `href` is a link, and its `items` are not shown. */
  href?: string
  /** Entries inside this group, shown when the group is open. Groups can be nested to any depth. */
  items?: NavbarItem[]
  /** Marks the page the user is on. Its groups start open, and screen readers hear "current page". */
  active?: boolean
}

/** Every piece of built-in text, so the Navbar can be translated. */
export interface NavbarLabels {
  /** Accessible name of the `<nav>` landmark. */
  navigation: string
  /** Name of the button that widens the Navbar. */
  expand: string
  /** Name of the button that narrows the Navbar. */
  collapse: string
  /** Name and placeholder of the search box. */
  search: string
  /** Shown when nothing matches the search. */
  noResults: string
}

/** What `renderLink` receives. Spread it onto your router's link component. */
export interface NavbarLinkProps {
  href: string
  className: string
  children: ReactNode
  'data-id': string
  'aria-current'?: 'page'
  'aria-label'?: string
  title?: string
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void
}

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  /** Required. Rendered as the `data-id` attribute, so tests and analytics can find this element. */
  dataId: string
  /** The menu. */
  items: NavbarItem[]
  /** Whether the Navbar is expanded, when the parent controls it. */
  expanded?: boolean
  /** Whether the Navbar starts expanded, when it keeps its own state. Defaults to `false`. */
  defaultExpanded?: boolean
  /** Called when the Navbar asks to expand or collapse. */
  onExpandedChange?: (expanded: boolean) => void
  /**
   * When `true`, the collapsed bar keeps its place on the page and the expanded Navbar opens over the content
   * next to it. A click outside, the Escape key or a link click closes it again. When `false` (the default), the
   * Navbar widens and pushes the content aside, and stays open until the toggle button is pressed.
   */
  overlay?: boolean
  /** Shows a search box that filters the menu by label. */
  searchable?: boolean
  /** Called with the search text whenever it changes. */
  onSearch?: (term: string) => void
  /** Called when a link is clicked, before the browser or router follows it. */
  onNavigate?: (item: NavbarItem, event: MouseEvent<HTMLAnchorElement>) => void
  /** Renders each link. Defaults to a plain `<a>`; pass your router's link component for client-side navigation. */
  renderLink?: (props: NavbarLinkProps) => ReactNode
  /** Replaces any of the built-in texts. */
  labels?: Partial<NavbarLabels>
}
