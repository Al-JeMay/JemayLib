import { useState } from 'react'
import preview from '../../../.storybook/preview'
import { fn } from 'storybook/test'
import { DateRangePicker } from './DateRangePicker'
import type { DateRangePickerProps, DateRangeValue } from './DateRangePicker.types'

const meta = preview.meta({
  title: 'Components/DateRangePicker',
  component: DateRangePicker,
  args: { dataId: 'story-date-range', onChange: fn() },
  argTypes: {
    // Dates are 'YYYY-MM-DD' strings, not the timestamps Storybook's date control produces.
    minDate: { control: 'text' },
    maxDate: { control: 'text' },
    value: { control: false },
    defaultValue: { control: false },
    presets: { control: false },
    labels: { control: false },
  },
})

export const Default = meta.story({})

export const WithValue = meta.story({
  args: { defaultValue: { start: '2026-12-01', end: '2026-12-24' } },
})

export const WithLabel = meta.story({
  args: { label: 'Report period' },
})

export const CustomFormat = meta.story({
  args: { defaultValue: { start: '2026-12-01', end: '2026-12-24' }, format: 'DD/MM/YYYY' },
})

export const MinMax = meta.story({
  args: { minDate: '2026-12-05', maxDate: '2026-12-20', placeholder: 'Between 5 and 20 December' },
})

export const CustomPresets = meta.story({
  args: {
    presets: [
      { label: 'Last weekend', getValue: () => ({ start: '2026-12-19', end: '2026-12-20' }) },
      { label: 'Christmas week', getValue: () => ({ start: '2026-12-21', end: '2026-12-27' }) },
      { label: 'Clear', getValue: () => ({ start: null, end: null }) },
    ],
    labels: { presetsHeading: 'Quick picks' },
  },
})

export const NoPresets = meta.story({
  args: { presets: [] },
})

export const WithError = meta.story({
  args: { error: 'Pick a date period' },
})

export const Disabled = meta.story({
  args: { disabled: true },
})

function ControlledDemo(props: DateRangePickerProps) {
  const [range, setRange] = useState<DateRangeValue>({ start: null, end: null })
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <DateRangePicker
        {...props}
        value={range}
        onChange={(next) => {
          setRange(next)
          props.onChange?.(next)
        }}
      />
      <code>{JSON.stringify(range)}</code>
    </div>
  )
}

/** The parent keeps the range in its own state; the line under the field shows what `onChange` sent. */
export const Controlled = meta.story({
  render: (args) => <ControlledDemo {...args} />,
})
