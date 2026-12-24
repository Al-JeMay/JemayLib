import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'
import type { DraftRange } from './DateRangePicker.types'
import {
  DEFAULT_LABELS,
  clampRange,
  countDays,
  defaultPresets,
  formatRange,
  isInRange,
  nextRange,
  toDay,
  toIso,
} from './DateRangePicker.utils'

const day = (iso: string) => dayjs(iso)
const draft = (start: string | null, end: string | null): DraftRange => ({
  start: start ? day(start) : null,
  end: end ? day(end) : null,
})
const asIso = (range: DraftRange) => ({ start: toIso(range.start), end: toIso(range.end) })

describe('toDay', () => {
  it('reads a YYYY-MM-DD string', () => {
    expect(toIso(toDay('2026-12-24'))).toBe('2026-12-24')
  })

  it('treats empty, missing and impossible dates as no date', () => {
    expect(toDay('')).toBeNull()
    expect(toDay(null)).toBeNull()
    expect(toDay(undefined)).toBeNull()
    expect(toDay('2026-13-45')).toBeNull()
    expect(toDay('2026-02-30')).toBeNull()
    expect(toDay('24/12/2026')).toBeNull()
  })
})

describe('nextRange', () => {
  it('starts a range on the first click', () => {
    const result = nextRange(draft(null, null), day('2026-12-10'))
    expect(asIso(result.draft)).toEqual({ start: '2026-12-10', end: null })
    expect(result.complete).toBe(false)
  })

  it('completes the range on the second click', () => {
    const result = nextRange(draft('2026-12-10', null), day('2026-12-20'))
    expect(asIso(result.draft)).toEqual({ start: '2026-12-10', end: '2026-12-20' })
    expect(result.complete).toBe(true)
  })

  it('swaps the days when the second click is before the first', () => {
    const result = nextRange(draft('2026-12-10', null), day('2026-12-05'))
    expect(asIso(result.draft)).toEqual({ start: '2026-12-05', end: '2026-12-10' })
    expect(result.complete).toBe(true)
  })

  it('starts again when a full range is already chosen', () => {
    const result = nextRange(draft('2026-12-10', '2026-12-20'), day('2026-12-15'))
    expect(asIso(result.draft)).toEqual({ start: '2026-12-15', end: null })
    expect(result.complete).toBe(false)
  })

  it('makes a one-day range when the same day is clicked twice', () => {
    const result = nextRange(draft('2026-12-10', null), day('2026-12-10'))
    expect(asIso(result.draft)).toEqual({ start: '2026-12-10', end: '2026-12-10' })
    expect(result.complete).toBe(true)
  })
})

describe('isInRange', () => {
  it('includes both ends and works in either order', () => {
    expect(isInRange(day('2026-12-15'), day('2026-12-20'), day('2026-12-10'))).toBe(true)
    expect(isInRange(day('2026-12-10'), day('2026-12-10'), day('2026-12-20'))).toBe(true)
    expect(isInRange(day('2026-12-20'), day('2026-12-10'), day('2026-12-20'))).toBe(true)
  })

  it('excludes days outside the range or when an end is missing', () => {
    expect(isInRange(day('2026-12-25'), day('2026-12-10'), day('2026-12-20'))).toBe(false)
    expect(isInRange(day('2026-12-15'), day('2026-12-10'), null)).toBe(false)
  })
})

describe('countDays', () => {
  it('counts both ends', () => {
    expect(countDays(draft('2026-12-10', '2026-12-10'))).toBe(1)
    expect(countDays(draft('2026-12-01', '2026-12-24'))).toBe(24)
  })

  it('counts a start on its own as one day and nothing as zero', () => {
    expect(countDays(draft('2026-12-10', null))).toBe(1)
    expect(countDays(draft(null, null))).toBe(0)
  })
})

describe('formatRange', () => {
  it('joins the two dates with an en dash', () => {
    expect(formatRange({ start: '2026-12-01', end: '2026-12-24' }, 'DD MMMM YYYY')).toBe(
      '01 December 2026 – 24 December 2026'
    )
  })

  it('returns null when the range is not complete', () => {
    expect(formatRange({ start: null, end: null }, 'DD MMMM YYYY')).toBeNull()
    expect(formatRange({ start: '2026-12-01', end: null }, 'DD MMMM YYYY')).toBeNull()
  })
})

describe('clampRange', () => {
  it('keeps the range inside minDate and maxDate', () => {
    expect(clampRange({ start: '2025-12-24', end: '2026-12-24' }, '2026-06-01', '2026-12-01')).toEqual({
      start: '2026-06-01',
      end: '2026-12-01',
    })
  })

  it('leaves a range that is already inside the limits, or a cleared range, alone', () => {
    expect(clampRange({ start: '2026-07-01', end: '2026-08-01' }, '2026-06-01', '2026-12-01')).toEqual({
      start: '2026-07-01',
      end: '2026-08-01',
    })
    expect(clampRange({ start: null, end: null }, '2026-06-01')).toEqual({ start: null, end: null })
  })
})

describe('defaultPresets', () => {
  const presets = defaultPresets(DEFAULT_LABELS, day('2026-12-24'))
  const values = Object.fromEntries(presets.map((preset) => [preset.label, preset.getValue()]))

  it('offers Today, 1 Week, 1 Month, 1 Year and Reset in that order', () => {
    expect(presets.map((preset) => preset.label)).toEqual(['Today', '1 Week', '1 Month', '1 Year', 'Reset'])
  })

  it('counts back from today', () => {
    expect(values['Today']).toEqual({ start: '2026-12-24', end: '2026-12-24' })
    expect(values['1 Week']).toEqual({ start: '2026-12-17', end: '2026-12-24' })
    expect(values['1 Month']).toEqual({ start: '2026-11-24', end: '2026-12-24' })
    expect(values['1 Year']).toEqual({ start: '2025-12-24', end: '2026-12-24' })
    expect(values['Reset']).toEqual({ start: null, end: null })
  })

  it('uses the given labels', () => {
    const labels = { ...DEFAULT_LABELS, today: 'Hari ini' }
    expect(defaultPresets(labels, day('2026-12-24'))[0]?.label).toBe('Hari ini')
  })
})
