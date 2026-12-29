import type { NavbarItem, NavbarLabels } from './Navbar.types'

/** The built-in English texts. */
export const DEFAULT_NAVBAR_LABELS: NavbarLabels = {
  navigation: 'Main navigation',
  expand: 'Expand navigation',
  collapse: 'Collapse navigation',
  search: 'Search',
  noResults: 'No matches',
}

/**
 * Keeps the entries whose label contains `term` (ignoring case and surrounding spaces), together with the groups
 * around them. A group whose own label matches keeps all its entries. An empty term returns `items` unchanged.
 */
export function filterNavbarItems(items: NavbarItem[], term: string): NavbarItem[] {
  const needle = term.trim().toLowerCase()
  if (!needle) return items

  const filter = (list: NavbarItem[]): NavbarItem[] =>
    list.flatMap((item) => {
      if (item.label.toLowerCase().includes(needle)) return [item]
      const children = item.items ? filter(item.items) : []
      return children.length > 0 ? [{ ...item, items: children }] : []
    })

  return filter(items)
}

/** The ids of every group that holds an active entry, outermost first. */
export function findActiveGroupIds(items: NavbarItem[]): string[] {
  return items.flatMap((item) => {
    const children = item.items ?? []
    return children.length > 0 && holdsActive(item) ? [item.id, ...findActiveGroupIds(children)] : []
  })
}

/** The ids of every group in `items`, at any depth. */
export function collectGroupIds(items: NavbarItem[]): string[] {
  return items.flatMap((item) => (item.items?.length ? [item.id, ...collectGroupIds(item.items)] : []))
}

/** Whether `item` is active or holds an active entry. */
export function holdsActive(item: NavbarItem): boolean {
  return Boolean(item.active) || (item.items ?? []).some(holdsActive)
}
