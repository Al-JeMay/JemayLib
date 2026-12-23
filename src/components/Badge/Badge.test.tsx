import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from './Badge'

describe('Badge', () => {
  it('renders its text', () => {
    render(<Badge dataId="status-badge">Active</Badge>)
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('renders dataId as the data-id attribute', () => {
    render(<Badge dataId="status-badge">Active</Badge>)
    expect(screen.getByText('Active')).toHaveAttribute('data-id', 'status-badge')
  })

  it('uses the neutral tone by default', () => {
    render(<Badge dataId="status-badge">Draft</Badge>)
    expect(screen.getByText('Draft')).toHaveClass('jm:bg-neutral-bg')
  })

  it('applies the given tone', () => {
    render(
      <Badge dataId="status-badge" tone="danger">
        Closed
      </Badge>
    )
    expect(screen.getByText('Closed')).toHaveClass('jm:bg-danger-bg')
  })
})
