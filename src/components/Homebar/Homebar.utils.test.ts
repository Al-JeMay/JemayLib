import { describe, expect, it } from 'vitest'
import { getInitials } from './Homebar.utils'

describe('getInitials', () => {
  it('takes the first letters of the first and last names', () => {
    expect(getInitials('Alreds Futerkister')).toBe('AF')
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
})
