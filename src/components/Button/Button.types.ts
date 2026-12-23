import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required. Rendered as the `data-id` attribute, so tests and analytics can find this element. */
  dataId: string
  /** Visual style of the button. */
  variant?: ButtonVariant
  /** Height and padding of the button. */
  size?: ButtonSize
  /** Stretch the button to the width of its container. */
  fullWidth?: boolean
  /** Icon shown before the label. */
  startIcon?: ReactNode
  /** Icon shown after the label. */
  endIcon?: ReactNode
}
