import type { HomebarLabels } from './Homebar.types'

/** The built-in English texts. */
export const DEFAULT_HOMEBAR_LABELS: HomebarLabels = {
  products: 'Products',
  account: 'Account',
  logOut: 'Log out',
}

/**
 * The first letters of the first and last words of `name`, upper-cased, or `'?'` when no word starts with a letter.
 * Words that start with anything else, such as a role in brackets, are skipped. Letters are taken whole, so one
 * outside the basic plane is not cut in half.
 */
export function getInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .map((word) => Array.from(word)[0] ?? '')
    .filter((first) => /\p{L}/u.test(first))
  if (letters.length === 0) return '?'
  const last = letters.length > 1 ? letters[letters.length - 1] : ''
  return (letters[0] + last).toUpperCase()
}
