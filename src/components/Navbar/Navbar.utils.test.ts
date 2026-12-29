import { describe, expect, it } from 'vitest'
import type { NavbarItem } from './Navbar.types'
import { filterNavbarItems, findActiveGroupIds } from './Navbar.utils'

const home: NavbarItem = { id: 'home', label: 'Home', href: '/' }
const allDocs: NavbarItem = { id: 'all', label: 'All documents', href: '/docs' }
const monthly: NavbarItem = { id: 'monthly', label: 'Monthly report', href: '/docs/reports/monthly' }
const yearly: NavbarItem = { id: 'yearly', label: 'Yearly summary', href: '/docs/reports/yearly' }
const reports: NavbarItem = { id: 'reports', label: 'Reports', items: [monthly, yearly] }
const docs: NavbarItem = { id: 'docs', label: 'Documents', items: [allDocs, reports] }
const profile: NavbarItem = { id: 'profile', label: 'Profile', href: '/settings/profile' }
const settings: NavbarItem = { id: 'settings', label: 'Settings', items: [profile] }
const menu: NavbarItem[] = [home, docs, settings]

describe('filterNavbarItems', () => {
  it('returns the whole menu when the search is empty or only spaces', () => {
    expect(filterNavbarItems(menu, '')).toEqual(menu)
    expect(filterNavbarItems(menu, '   ')).toEqual(menu)
  })

  it('keeps a matching link and the groups around it, ignoring case', () => {
    expect(filterNavbarItems(menu, 'MONTHLY')).toEqual([
      { id: 'docs', label: 'Documents', items: [{ id: 'reports', label: 'Reports', items: [monthly] }] },
    ])
  })

  it('keeps every entry of a group whose own label matches', () => {
    expect(filterNavbarItems(menu, 'reports')).toEqual([{ id: 'docs', label: 'Documents', items: [reports] }])
  })

  it('keeps entries from several groups when they all match', () => {
    expect(filterNavbarItems(menu, 'pro')).toEqual([settings])
    expect(filterNavbarItems(menu, 'o')).toEqual(menu)
  })

  it('trims the search text before matching', () => {
    expect(filterNavbarItems(menu, '  home ')).toEqual([home])
  })

  it('returns an empty menu when nothing matches', () => {
    expect(filterNavbarItems(menu, 'invoices')).toEqual([])
  })
})

describe('findActiveGroupIds', () => {
  it('returns every group around the active entry, outermost first', () => {
    const activeMenu: NavbarItem[] = [home, { ...docs, items: [allDocs, { ...reports, items: [{ ...monthly, active: true }, yearly] }] }, settings]
    expect(findActiveGroupIds(activeMenu)).toEqual(['docs', 'reports'])
  })

  it('returns nothing when no entry is active', () => {
    expect(findActiveGroupIds(menu)).toEqual([])
  })

  it('returns nothing when the active entry is at the top level', () => {
    expect(findActiveGroupIds([{ ...home, active: true }, docs])).toEqual([])
  })

  it('includes a group that is itself marked active and has entries', () => {
    expect(findActiveGroupIds([{ ...settings, active: true }])).toEqual(['settings'])
  })
})
