import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { DateRangePicker } from './DateRangePicker'

const PLACEHOLDER = 'Select a date period'

// Only Date is faked, so "today" is 24 December 2026 while timers and transitions stay real.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-24T10:00:00'))
})

afterEach(() => {
  vi.useRealTimers()
})

async function openPicker(name: string | RegExp = PLACEHOLDER) {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name }))
  const dialog = await screen.findByRole('dialog', { name: 'Choose a date range' })
  return { user, dialog }
}

// December 2026 starts on a Tuesday and shows days from November and January too, so the tests
// only click day numbers that appear once on the grid (4 to 28).
const dayCell = (dialog: HTMLElement, day: number) => within(dialog).getByRole('gridcell', { name: String(day) })

const waitForClose = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

describe('DateRangePicker', () => {
  it('shows the placeholder when no range is chosen', () => {
    render(<DateRangePicker dataId="picker" />)
    expect(screen.getByRole('button', { name: PLACEHOLDER })).toBeInTheDocument()
  })

  it('renders dataId as the data-id attribute', () => {
    render(<DateRangePicker dataId="picker" />)
    const field = screen.getByRole('button', { name: PLACEHOLDER })
    expect(field).toHaveAttribute('data-id', 'picker-field')
    expect(field.closest('[data-id="picker"]')).not.toBeNull()
  })

  it('keeps the consumer className on the root', () => {
    render(<DateRangePicker dataId="picker" className="my-picker" />)
    expect(screen.getByRole('button', { name: PLACEHOLDER }).closest('[data-id="picker"]')).toHaveClass('my-picker')
  })

  it('shows the range in the default format', () => {
    render(<DateRangePicker dataId="picker" value={{ start: '2026-12-01', end: '2026-12-24' }} />)
    expect(screen.getByRole('button', { name: '01 December 2026 – 24 December 2026' })).toBeInTheDocument()
  })

  it('uses a custom format', () => {
    render(<DateRangePicker dataId="picker" value={{ start: '2026-12-01', end: '2026-12-24' }} format="DD/MM/YYYY" />)
    expect(screen.getByRole('button', { name: '01/12/2026 – 24/12/2026' })).toBeInTheDocument()
  })

  it('opens a panel with the calendar and the five presets', async () => {
    render(<DateRangePicker dataId="picker" />)
    const { dialog } = await openPicker()
    expect(within(dialog).getByRole('grid')).toBeInTheDocument()
    for (const label of ['Today', '1 Week', '1 Month', '1 Year', 'Reset']) {
      expect(within(dialog).getByRole('button', { name: label })).toBeInTheDocument()
    }
  })

  // jemaylib has no CSS reset, so its own buttons and paragraphs must undo the browser's defaults.
  it("undoes the browser's default button and paragraph styles", async () => {
    render(<DateRangePicker dataId="picker" error="Pick a date period" />)
    expect(screen.getByText('Pick a date period')).toHaveClass('jm:m-0')
    const { dialog } = await openPicker()
    expect(within(dialog).getByRole('button', { name: 'Today' })).toHaveClass('jm:border-0', 'jm:bg-transparent', 'jm:font-sans')
    expect(within(dialog).getByText('Select')).toHaveClass('jm:m-0')
    expect(within(dialog).getByText('Selected: 0')).toHaveClass('jm:m-0')
  })

  it('starts weeks on Monday', async () => {
    render(<DateRangePicker dataId="picker" />)
    const { dialog } = await openPicker()
    expect(within(dialog).getAllByRole('columnheader')[0]).toHaveAccessibleName('Monday')
  })

  it('opens on the month of the chosen start', async () => {
    render(<DateRangePicker dataId="picker" value={{ start: '2026-03-02', end: '2026-03-09' }} />)
    const { dialog } = await openPicker('02 March 2026 – 09 March 2026')
    expect(within(dialog).getByText('March 2026')).toBeInTheDocument()
  })

  it('picks a range with two clicks and closes', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker dataId="picker" onChange={onChange} />)
    const { user, dialog } = await openPicker()
    await user.click(dayCell(dialog, 10))
    expect(onChange).not.toHaveBeenCalled()
    await user.click(dayCell(dialog, 20))
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-12-10', end: '2026-12-20' })
    await waitForClose()
  })

  it('swaps the days when the end is picked before the start', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker dataId="picker" onChange={onChange} />)
    const { user, dialog } = await openPicker()
    await user.click(dayCell(dialog, 20))
    await user.click(dayCell(dialog, 10))
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-12-10', end: '2026-12-20' })
  })

  it('counts the selected days in the footer', async () => {
    render(<DateRangePicker dataId="picker" />)
    const { user, dialog } = await openPicker()
    expect(within(dialog).getByText('Selected: 0')).toBeInTheDocument()
    await user.click(dayCell(dialog, 10))
    expect(within(dialog).getByText('Selected: 1')).toBeInTheDocument()
  })

  it('picks today with the Today preset', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker dataId="picker" onChange={onChange} />)
    const { user, dialog } = await openPicker()
    await user.click(within(dialog).getByRole('button', { name: 'Today' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-12-24', end: '2026-12-24' })
    await waitForClose()
  })

  it('clears the range with the Reset preset', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker dataId="picker" defaultValue={{ start: '2026-12-01', end: '2026-12-24' }} onChange={onChange} />)
    const { user, dialog } = await openPicker('01 December 2026 – 24 December 2026')
    await user.click(within(dialog).getByRole('button', { name: 'Reset' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: null, end: null })
    await waitForClose()
    expect(screen.getByRole('button', { name: PLACEHOLDER })).toBeInTheDocument()
  })

  it('disables days before minDate', async () => {
    render(<DateRangePicker dataId="picker" minDate="2026-12-05" />)
    const { dialog } = await openPicker()
    expect(dayCell(dialog, 4)).toBeDisabled()
    expect(dayCell(dialog, 5)).toBeEnabled()
  })

  it('keeps a preset inside minDate', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker dataId="picker" minDate="2026-06-01" onChange={onChange} />)
    const { user, dialog } = await openPicker()
    await user.click(within(dialog).getByRole('button', { name: '1 Year' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-06-01', end: '2026-12-24' })
  })

  it('drops an unfinished pick when the panel is closed', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker dataId="picker" defaultValue={{ start: '2026-12-01', end: '2026-12-02' }} onChange={onChange} />)
    const { user, dialog } = await openPicker('01 December 2026 – 02 December 2026')
    await user.click(dayCell(dialog, 10))
    await user.keyboard('{Escape}')
    await waitForClose()
    expect(onChange).not.toHaveBeenCalled()
    const reopened = await openPicker('01 December 2026 – 02 December 2026')
    expect(within(reopened.dialog).getByText('Selected: 2')).toBeInTheDocument()
  })

  it('follows a changed value', () => {
    const { rerender } = render(<DateRangePicker dataId="picker" value={{ start: '2026-12-01', end: '2026-12-02' }} />)
    rerender(<DateRangePicker dataId="picker" value={{ start: '2026-12-10', end: '2026-12-20' }} />)
    expect(screen.getByRole('button', { name: '10 December 2026 – 20 December 2026' })).toBeInTheDocument()
  })

  it('shows a picked range when it keeps its own state', async () => {
    render(<DateRangePicker dataId="picker" defaultValue={{ start: null, end: null }} />)
    const { user, dialog } = await openPicker()
    await user.click(dayCell(dialog, 10))
    await user.click(dayCell(dialog, 20))
    await waitForClose()
    expect(screen.getByRole('button', { name: '10 December 2026 – 20 December 2026' })).toBeInTheDocument()
  })

  it('treats an invalid date in value as no date', () => {
    render(<DateRangePicker dataId="picker" value={{ start: '2026-13-45', end: '' }} />)
    expect(screen.getByRole('button', { name: PLACEHOLDER })).toBeInTheDocument()
  })

  it('uses custom labels and presets', async () => {
    const lastWeekend = { label: 'Last weekend', getValue: () => ({ start: '2026-12-19', end: '2026-12-20' }) }
    const onChange = vi.fn()
    render(<DateRangePicker dataId="picker" presets={[lastWeekend]} labels={{ selected: 'Dipilih' }} onChange={onChange} />)
    const { user, dialog } = await openPicker()
    expect(within(dialog).queryByRole('button', { name: 'Today' })).not.toBeInTheDocument()
    expect(within(dialog).getByText('Dipilih: 0')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Last weekend' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-12-19', end: '2026-12-20' })
  })

  it('hides the presets when given an empty list', async () => {
    render(<DateRangePicker dataId="picker" presets={[]} />)
    const { dialog } = await openPicker()
    expect(within(dialog).queryByRole('button', { name: 'Today' })).not.toBeInTheDocument()
  })

  it('shows an error under the field and outlines the field in red', () => {
    render(<DateRangePicker dataId="picker" error="Pick a date period" />)
    const field = screen.getByRole('button', { name: PLACEHOLDER })
    expect(field).toHaveClass('jm:border-danger-fg')
    expect(field).toHaveAccessibleDescription('Pick a date period')
  })

  it('does not open when disabled', async () => {
    const user = userEvent.setup()
    render(<DateRangePicker dataId="picker" disabled />)
    const field = screen.getByRole('button', { name: PLACEHOLDER })
    expect(field).toBeDisabled()
    await user.click(field)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('picks a range with the keyboard', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker dataId="picker" onChange={onChange} />)
    const { user, dialog } = await openPicker()
    dayCell(dialog, 10).focus()
    await user.keyboard('{Enter}')
    expect(within(dialog).getByText('Selected: 1')).toBeInTheDocument()
    await user.keyboard('{ArrowRight}{ArrowRight}{Enter}')
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: '2026-12-10', end: '2026-12-12' })
  })

  it('names the field with its label and the chosen range', async () => {
    render(<DateRangePicker dataId="picker" label="Report period" value={{ start: '2026-12-01', end: '2026-12-24' }} />)
    const field = screen.getByRole('button', { name: 'Report period 01 December 2026 – 24 December 2026' })
    await userEvent.setup().click(screen.getByText('Report period'))
    expect(field).toHaveAttribute('aria-expanded', 'true')
  })

  it("keeps the panel light inside an app's dark MUI theme", async () => {
    render(
      <ThemeProvider theme={createTheme({ palette: { mode: 'dark' } })}>
        <DateRangePicker dataId="picker" />
      </ThemeProvider>
    )
    const { dialog } = await openPicker()
    expect(getComputedStyle(dialog).backgroundColor).toBe('rgb(255, 255, 255)')
  })

  it('stacks the presets above the calendar on narrow screens', async () => {
    render(<DateRangePicker dataId="picker" />)
    const { dialog } = await openPicker()
    const panel = within(dialog).getByText('Selected: 0').closest('[data-id="picker-panel"]')
    expect(panel).toHaveClass('jm:flex-col', 'jm:sm:flex-row')
  })
})
