import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders its label as an accessible button', () => {
    render(<Button dataId="save-button">Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })

  it('renders dataId as the data-id attribute', () => {
    render(<Button dataId="save-button">Save</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('data-id', 'save-button')
  })

  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<Button dataId="save-button">Save</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('applies the classes of the chosen variant and size', () => {
    render(
      <Button dataId="save-button" variant="ghost" size="lg">
        Save
      </Button>
    )
    const button = screen.getByRole('button')
    expect(button).toHaveClass('jm:bg-transparent', 'jm:h-12')
    expect(button).not.toHaveClass('jm:bg-primary')
  })

  it('keeps a className passed by the consumer', () => {
    render(
      <Button dataId="save-button" className="my-button">
        Save
      </Button>
    )
    expect(screen.getByRole('button')).toHaveClass('my-button', 'jm:bg-primary')
  })

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn()
    render(
      <Button dataId="save-button" onClick={onClick}>
        Save
      </Button>
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button dataId="save-button" disabled onClick={onClick}>
        Save
      </Button>
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('forwards its ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <Button dataId="save-button" ref={ref}>
        Save
      </Button>
    )
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })
})
