import { describe, expect, it } from 'vitest'
import { getInitials } from './Homebar.utils'

describe('getInitials', () => {
  it('takes the first letters of the first and last names', () => {
    expect(getInitials('Jamie Rivera')).toBe('JR')
  })

  it('skips middle names and extra spaces, and upper-cases the letters', () => {
    expect(getInitials('  mary   jane watson ')).toBe('MW')
  })

  it('uses one letter for a one-word name', () => {
    expect(getInitials('admin')).toBe('A')
  })

  it('falls back to a question mark when there is no name', () => {
    expect(getInitials('')).toBe('?')
    expect(getInitials('  ')).toBe('?')
  })

  it('skips words that do not start with a letter, such as a role in brackets', () => {
    expect(getInitials('Jamie Rivera (Contractor)')).toBe('JR')
    expect(getInitials('(Admin) Jamie Rivera')).toBe('JR')
  })

  it('falls back to a question mark when the name has no letters', () => {
    expect(getInitials('—')).toBe('?')
    expect(getInitials('123 456')).toBe('?')
  })

  it('keeps a letter outside the basic plane whole', () => {
    expect(getInitials('𝒜da Lovelace')).toBe('𝒜L')
  })
})
