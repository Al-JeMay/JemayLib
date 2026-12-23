import { cva } from 'class-variance-authority'

/** Tailwind classes for each Badge tone. */
export const badgeVariants = /* @__PURE__ */ cva(
  'jm:inline-flex jm:items-center jm:rounded-full jm:px-2 jm:py-0.5 jm:font-sans jm:text-xs jm:leading-5 jm:font-semibold jm:whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'jm:bg-neutral-bg jm:text-neutral-fg',
        info: 'jm:bg-info-bg jm:text-info-fg',
        success: 'jm:bg-success-bg jm:text-success-fg',
        warning: 'jm:bg-warning-bg jm:text-warning-fg',
        danger: 'jm:bg-danger-bg jm:text-danger-fg',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  }
)
