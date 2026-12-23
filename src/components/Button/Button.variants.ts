import { cva } from 'class-variance-authority'

/** Tailwind classes for each Button variant and size. */
export const buttonVariants = /* @__PURE__ */ cva(
  [
    'jm:inline-flex jm:items-center jm:justify-center jm:gap-2',
    'jm:rounded-md jm:border jm:border-transparent jm:font-sans jm:leading-none jm:font-semibold',
    'jm:cursor-pointer jm:transition-colors',
    'jm:focus-visible:ring-3 jm:focus-visible:ring-primary/40 jm:focus-visible:outline-none',
    'jm:disabled:cursor-not-allowed jm:disabled:opacity-50',
  ],
  {
    variants: {
      variant: {
        primary: 'jm:bg-primary jm:text-on-primary jm:enabled:hover:bg-primary-hover',
        secondary: 'jm:border-border jm:bg-surface jm:text-text jm:enabled:hover:bg-surface-hover',
        ghost: 'jm:bg-transparent jm:text-primary jm:enabled:hover:bg-surface-hover',
      },
      size: {
        sm: 'jm:h-8 jm:px-3 jm:text-xs',
        md: 'jm:h-10 jm:px-4 jm:text-sm',
        lg: 'jm:h-12 jm:px-5 jm:text-base',
      },
      fullWidth: {
        true: 'jm:w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  }
)
