import type { HTMLAttributes } from 'react'
import type { Dayjs } from 'dayjs'

/** A date range as two `'YYYY-MM-DD'` strings. `null` means that end of the range is not chosen. */
export interface DateRangeValue {
  start: string | null
  end: string | null
}

/** A quick pick shown next to the calendar, such as "1 Week". */
export interface DateRangePreset {
  /** Text on the button. */
  label: string
  /** The range the preset selects. Return `{ start: null, end: null }` to clear the range. */
  getValue: () => DateRangeValue
}

/** Every piece of built-in text, so the picker can be translated. */
export interface DateRangePickerLabels {
  today: string
  oneWeek: string
  oneMonth: string
  oneYear: string
  reset: string
  /** Footer text before the day count: "Selected: 7". */
  selected: string
  /** Heading above the presets. */
  presetsHeading: string
  /** Accessible name of the pop-up panel. */
  dialog: string
}

export interface DateRangePickerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Required. Rendered as the `data-id` attribute, so tests and analytics can find this element. */
  dataId: string
  /** The selected range, when the parent controls it. */
  value?: DateRangeValue
  /** The starting range, when the picker keeps its own state. */
  defaultValue?: DateRangeValue
  /** Called with a complete range, or with `{ start: null, end: null }` when the range is reset. */
  onChange?: (value: DateRangeValue) => void
  /** Earliest day that can be picked, as `'YYYY-MM-DD'`. */
  minDate?: string
  /** Latest day that can be picked, as `'YYYY-MM-DD'`. */
  maxDate?: string
  /** dayjs format for the dates shown in the field. */
  format?: string
  /** Text shown in the field when no range is chosen. */
  placeholder?: string
  /** Quick picks next to the calendar. Defaults to Today, 1 Week, 1 Month, 1 Year and Reset; `[]` hides them. */
  presets?: DateRangePreset[]
  /** Replaces any of the built-in texts. */
  labels?: Partial<DateRangePickerLabels>
  /** Visible label above the field. Screen readers hear it together with the chosen range. */
  label?: string
  /** Error message shown under the field, which also turns the field's border red. */
  error?: string
  /** Stops the field from opening. */
  disabled?: boolean
}

/** A range while it is being picked, as dayjs days. */
export interface DraftRange {
  start: Dayjs | null
  end: Dayjs | null
}
