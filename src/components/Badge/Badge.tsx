import { cx } from 'class-variance-authority'
import type { BadgeProps } from './Badge.types'
import { badgeVariants } from './Badge.variants'

/** A small label for a status or a count, such as "Active" or "Draft". */
export function Badge({ dataId, tone, className, ...rest }: BadgeProps) {
  return <span data-id={dataId} className={cx(badgeVariants({ tone }), className)} {...rest} />
}
