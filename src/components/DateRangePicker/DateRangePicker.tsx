import { createContext, useContext, useId, useState } from 'react'
import type { MouseEvent } from 'react'
import { cx } from 'class-variance-authority'
import type { Dayjs } from 'dayjs'
// The .js extension lets Node and server renderers load it without a bundler, as MUI does.
import 'dayjs/locale/en-gb.js'
import Popover from '@mui/material/Popover'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { PickerDay } from '@mui/x-date-pickers/PickerDay'
import type { PickerDayProps } from '@mui/x-date-pickers/PickerDay'
import type { DateRangePickerProps, DateRangeValue, DraftRange } from './DateRangePicker.types'
import {
  dateRangeErrorVariants,
  dateRangeFieldVariants,
  dateRangeFooterVariants,
  dateRangeLabelVariants,
  dateRangePanelVariants,
  dateRangePickerVariants,
  dateRangePresetHeadingVariants,
  dateRangePresetListVariants,
  dateRangePresetVariants,
} from './DateRangePicker.variants'
import { DEFAULT_LABELS, clampRange, countDays, defaultPresets, formatRange, nextRange, toDay, toIso } from './DateRangePicker.utils'

const EMPTY: DateRangeValue = { start: null, end: null }

// MUI parts use jemaylib's font and MUI's default light palette, even inside an app's own (say, dark)
// MUI theme. Colours come from the --jm-* variables in `sx` below, so re-theming jemaylib re-themes the
// calendar too.
const calendarTheme = createTheme({ typography: { fontFamily: 'var(--jm-font-sans)' } })

// No margin between days, so the shading between the two ends is one band.
const daySx = {
  '--PickerDay-horizontalMargin': 0,
  boxSizing: 'content-box',
  px: '2px',
  '&.Mui-selected, &.Mui-selected:hover, &.Mui-selected:focus': {
    backgroundColor: 'var(--jm-color-primary)',
    color: 'var(--jm-color-on-primary)',
  },
  // A ring for keyboard focus, drawn above the neighbouring days.
  '&.Mui-focusVisible': {
    outline: '2px solid var(--jm-color-primary)',
    outlineOffset: '1px',
    position: 'relative',
    zIndex: 1,
  },
}

interface RangeContextValue {
  dataId: string
  draft: DraftRange
  hover: Dayjs | null
  setHover: (day: Dayjs | null) => void
}

// Hands the range to each day cell without MUI's slotProps, which would need an `any` cast.
const RangeContext = createContext<RangeContextValue | null>(null)

/** A calendar day that knows about the range: its ends are filled, the days between are shaded. */
function RangeDay(props: PickerDayProps) {
  const range = useContext(RangeContext)
  if (!range) return <PickerDay {...props} />

  const { day } = props
  const { dataId, draft, hover, setHover } = range
  const other = draft.end ?? hover
  const [low, high] = draft.start && other ? (draft.start.isAfter(other, 'day') ? [other, draft.start] : [draft.start, other]) : [null, null]
  const inBand = !!low && !!high && !day.isBefore(low, 'day') && !day.isAfter(high, 'day')
  const isEnd = [draft.start, draft.end].some((end) => !!end && day.isSame(end, 'day'))
  const isLow = !!low && day.isSame(low, 'day')
  const isHigh = !!high && day.isSame(high, 'day')
  const radius = isLow && isHigh ? '9999px' : isLow ? '9999px 0 0 9999px' : isHigh ? '0 9999px 9999px 0' : 0

  return (
    <PickerDay
      {...props}
      data-id={`${dataId}-day`}
      selected={isEnd}
      aria-selected={isEnd || (inBand && !!draft.end)}
      onPointerEnter={() => setHover(day)}
      onPointerLeave={() => setHover(null)}
      sx={inBand ? { ...daySx, borderRadius: radius, backgroundColor: 'var(--jm-color-range-bg)' } : daySx}
    />
  )
}

function CalendarIcon() {
  return (
    <svg className="jm:size-4 jm:shrink-0 jm:text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  )
}

/** A field that opens a calendar for picking a start and an end date, with quick picks such as "1 Week". */
export function DateRangePicker({
  dataId,
  value,
  defaultValue,
  onChange,
  minDate,
  maxDate,
  format = 'DD MMMM YYYY',
  placeholder = 'Select a date period',
  presets,
  labels: labelOverrides,
  label,
  error,
  disabled,
  className,
  ...rest
}: DateRangePickerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides }
  const isControlled = value !== undefined
  const [ownValue, setOwnValue] = useState<DateRangeValue>(defaultValue ?? EMPTY)
  const current = isControlled ? value : ownValue

  // The field the panel hangs from; `null` while the panel is closed.
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [draft, setDraft] = useState<DraftRange>({ start: null, end: null })
  const [hover, setHover] = useState<Dayjs | null>(null)

  const fieldId = useId()
  const labelId = useId()
  const valueId = useId()
  const errorId = useId()
  const presetList = presets ?? defaultPresets(labels)
  const text = formatRange(current, format)

  const openPanel = (event: MouseEvent<HTMLButtonElement>) => {
    const start = toDay(current.start)
    const end = toDay(current.end)
    setDraft(start && end ? { start, end } : { start: null, end: null })
    setHover(null)
    setAnchor(event.currentTarget)
  }

  const commit = (next: DateRangeValue) => {
    if (!isControlled) setOwnValue(next)
    onChange?.(next)
    setAnchor(null)
  }

  const pick = (day: Dayjs) => {
    const next = nextRange(draft, day)
    setDraft(next.draft)
    if (next.complete) commit({ start: toIso(next.draft.start), end: toIso(next.draft.end) })
  }

  const range: RangeContextValue = { dataId, draft, hover, setHover }

  return (
    <div data-id={dataId} className={cx(dateRangePickerVariants(), className)} {...rest}>
      {label && (
        <label id={labelId} htmlFor={fieldId} data-id={`${dataId}-label`} className={dateRangeLabelVariants()}>
          {label}
        </label>
      )}
      <button
        id={fieldId}
        type="button"
        data-id={`${dataId}-field`}
        className={dateRangeFieldVariants({ invalid: !!error, empty: !text })}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={!!anchor}
        aria-labelledby={label ? `${labelId} ${valueId}` : undefined}
        aria-describedby={error ? errorId : undefined}
        onClick={openPanel}
      >
        <span id={valueId}>{text ?? placeholder}</span>
        <CalendarIcon />
      </button>

      {error && (
        <p id={errorId} data-id={`${dataId}-error`} className={dateRangeErrorVariants()}>
          {error}
        </p>
      )}

      <ThemeProvider theme={calendarTheme}>
        <Popover
          open={!!anchor}
          anchorEl={anchor}
          onClose={() => setAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          slotProps={{ paper: { role: 'dialog', 'aria-label': labels.dialog } }}
        >
          <div data-id={`${dataId}-panel`} className={dateRangePanelVariants()}>
            {presetList.length > 0 && (
              <div className={dateRangePresetListVariants()}>
                <p className={dateRangePresetHeadingVariants()}>{labels.presetsHeading}</p>
                {presetList.map((preset, index) => (
                  <button
                    key={`${index}-${preset.label}`}
                    type="button"
                    data-id={`${dataId}-preset-${index}`}
                    className={dateRangePresetVariants()}
                    onClick={() => commit(clampRange(preset.getValue(), minDate, maxDate))}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            <div>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
                <RangeContext.Provider value={range}>
                  <DateCalendar
                    data-id={`${dataId}-calendar`}
                    views={['day']}
                    value={draft.start}
                    minDate={toDay(minDate) ?? undefined}
                    maxDate={toDay(maxDate) ?? undefined}
                    showDaysOutsideCurrentMonth
                    slots={{ day: RangeDay }}
                    // Clicks, Enter and Space all arrive here; MUI handles the keys itself.
                    onChange={(day) => {
                      if (day) pick(day)
                    }}
                  />
                </RangeContext.Provider>
              </LocalizationProvider>
              <p data-id={`${dataId}-footer`} className={dateRangeFooterVariants()}>
                {`${labels.selected}: ${countDays(draft)}`}
              </p>
            </div>
          </div>
        </Popover>
      </ThemeProvider>
    </div>
  )
}
