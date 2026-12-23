import { forwardRef } from 'react'
import { cx } from 'class-variance-authority'
import type { ButtonProps } from './Button.types'
import { buttonVariants } from './Button.variants'

/** A clickable button with three variants and three sizes. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { dataId, variant, size, fullWidth, startIcon, endIcon, className, type = 'button', children, ...rest },
  ref
) {
  return (
    <button ref={ref} type={type} data-id={dataId} className={cx(buttonVariants({ variant, size, fullWidth }), className)} {...rest}>
      {startIcon && <span className="jm:inline-flex">{startIcon}</span>}
      {children}
      {endIcon && <span className="jm:inline-flex">{endIcon}</span>}
    </button>
  )
})
