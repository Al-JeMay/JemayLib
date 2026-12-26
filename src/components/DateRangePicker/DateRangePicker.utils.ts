import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import type { DateRangePickerLabels, DateRangePreset, DateRangeValue, DraftRange } from './DateRangePicker.types'

/** The format of every date that goes in or out of the picker. */
export const ISO_FORMAT = 'YYYY-MM-DD'

export const DEFAULT_LABELS: DateRangePickerLabels = {
  today: 'Today',
  oneWeek: '1 Week',
  oneMonth: '1 Month',
  oneYear: '1 Year',
  reset: 'Reset',
  selected: 'Selected',
  presetsHeading: 'Select',
  dialog: 'Choose a date range',
}

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Reads a `'YYYY-MM-DD'` string. Anything else, including impossible dates such as 2026-02-30, gives `null`. */
export function toDay(iso: string | null | undefined): Dayjs | null {
  if (!iso || !ISO_PATTERN.test(iso)) return null
  const day = dayjs(iso)
  return day.isValid() && day.format(ISO_FORMAT) === iso ? day : null
}

export function toIso(day: Dayjs | null): string | null {
  return day ? day.format(ISO_FORMAT) : null
}

/** What a click on `clicked` does: the first click starts a range, the second completes it. */
export function nextRange(draft: DraftRange, clicked: Dayjs): { draft: DraftRange; complete: boolean } {
  if (!draft.start || draft.end) {
    return { draft: { start: clicked, end: null }, complete: false }
  }
  const [start, end] = clicked.isBefore(draft.start, 'day') ? [clicked, draft.start] : [draft.start, clicked]
  return { draft: { start, end }, complete: true }
}

/** Whether `day` lies between `a` and `b`, both included, in either order. */
export function isInRange(day: Dayjs, a: Dayjs | null, b: Dayjs | null): boolean {
  if (!a || !b) return false
  const [low, high] = a.isAfter(b, 'day') ? [b, a] : [a, b]
  return !day.isBefore(low, 'day') && !day.isAfter(high, 'day')
}

/** Number of days in the range, both ends included. A start on its own counts as one day. */
export function countDays(draft: DraftRange): number {
  if (!draft.start) return 0
  if (!draft.end) return 1
  return Math.abs(draft.end.startOf('day').diff(draft.start.startOf('day'), 'day')) + 1
}

/** The text shown in the field, or `null` when the range is not complete. */
export function formatRange(value: DateRangeValue, format: string): string | null {
  const start = toDay(value.start)
  const end = toDay(value.end)
  if (!start || !end) return null
  return `${start.format(format)} – ${end.format(format)}`
}

/** Moves any end of the range that falls outside `minDate`/`maxDate` onto the limit. */
export function clampRange(value: DateRangeValue, minDate?: string, maxDate?: string): DateRangeValue {
  const min = toDay(minDate)
  const max = toDay(maxDate)
  const clamp = (iso: string | null): string | null => {
    const day = toDay(iso)
    if (!day) return iso
    if (min && day.isBefore(min, 'day')) return toIso(min)
    if (max && day.isAfter(max, 'day')) return toIso(max)
    return iso
  }
  return { start: clamp(value.start), end: clamp(value.end) }
}

/** The built-in quick picks. `today` is read when a preset is chosen, unless one is given. */
export function defaultPresets(labels: DateRangePickerLabels, today?: Dayjs): DateRangePreset[] {
  const now = () => (today ?? dayjs()).startOf('day')
  const backTo = (unit: 'week' | 'month' | 'year') => (): DateRangeValue => ({
    start: toIso(now().subtract(1, unit)),
    end: toIso(now()),
  })
  return [
    { label: labels.today, getValue: () => ({ start: toIso(now()), end: toIso(now()) }) },
    { label: labels.oneWeek, getValue: backTo('week') },
    { label: labels.oneMonth, getValue: backTo('month') },
    { label: labels.oneYear, getValue: backTo('year') },
    { label: labels.reset, getValue: () => ({ start: null, end: null }) },
  ]
}
