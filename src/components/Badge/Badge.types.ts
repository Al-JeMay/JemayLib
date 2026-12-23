import type { HTMLAttributes } from 'react'

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Required. Rendered as the `data-id` attribute, so tests and analytics can find this element. */
  dataId: string
  /** Colour of the badge, chosen by meaning. */
  tone?: BadgeTone
}
