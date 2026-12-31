import type { HomebarLabels } from './Homebar.types'

/** The built-in English texts. */
export const DEFAULT_HOMEBAR_LABELS: HomebarLabels = {
  products: 'Products',
  account: 'Account',
  logOut: 'Log out',
}

/** The first letters of the first and last words of `name`, upper-cased, or `'?'` when it has no words. */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  const first = words[0].charAt(0)
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : ''
  return (first + last).toUpperCase()
}
