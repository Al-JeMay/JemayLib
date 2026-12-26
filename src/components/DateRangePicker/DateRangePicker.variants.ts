import { cva } from 'class-variance-authority'

// Tailwind classes for the parts of DateRangePicker that jemaylib renders itself.
// MUI's calendar cells are styled with `sx` in DateRangePicker.tsx instead, because
// Tailwind utilities lose to MUI's own styles unless the app turns on MUI's CSS layers.

const focusRing = 'jm:focus-visible:ring-3 jm:focus-visible:ring-primary/40 jm:focus-visible:outline-none'

/** The outer wrapper: the field and the error under it. */
export const dateRangePickerVariants = /* @__PURE__ */ cva('jm:inline-flex jm:flex-col jm:gap-1 jm:font-sans')

/** The optional label above the field. */
export const dateRangeLabelVariants = /* @__PURE__ */ cva('jm:text-sm jm:font-medium jm:text-text')

/** The button that shows the range and opens the panel. */
export const dateRangeFieldVariants = /* @__PURE__ */ cva(
  [
    'jm:inline-flex jm:h-10 jm:min-w-72 jm:items-center jm:justify-between jm:gap-3 jm:px-3',
    'jm:rounded-md jm:border jm:bg-surface jm:text-left jm:font-sans jm:text-sm',
    'jm:cursor-pointer jm:transition-colors jm:enabled:hover:bg-surface-hover',
    focusRing,
    'jm:disabled:cursor-not-allowed jm:disabled:opacity-50',
  ],
  {
    variants: {
      invalid: {
        true: 'jm:border-danger-fg',
        false: 'jm:border-border',
      },
      empty: {
        true: 'jm:text-muted',
        false: 'jm:text-text',
      },
    },
    defaultVariants: {
      invalid: false,
      empty: false,
    },
  }
)

/** The error message under the field. */
export const dateRangeErrorVariants = /* @__PURE__ */ cva('jm:m-0 jm:text-xs jm:text-danger-fg')

/** The content of the pop-up panel. */
export const dateRangePanelVariants = /* @__PURE__ */ cva('jm:flex jm:flex-col jm:font-sans jm:text-text jm:sm:flex-row')

/** The quick picks: a wrapping row above the calendar on narrow screens, a column beside it from `sm` up. */
export const dateRangePresetListVariants = /* @__PURE__ */ cva(
  'jm:flex jm:flex-row jm:flex-wrap jm:gap-1 jm:border-b jm:border-border jm:p-3 jm:sm:min-w-32 jm:sm:flex-col jm:sm:flex-nowrap jm:sm:border-r jm:sm:border-b-0'
)

/** The heading above the quick picks. */
export const dateRangePresetHeadingVariants = /* @__PURE__ */ cva('jm:m-0 jm:w-full jm:px-3 jm:pb-1 jm:text-xs jm:font-semibold jm:text-muted')

/** One quick pick. */
export const dateRangePresetVariants = /* @__PURE__ */ cva([
  'jm:rounded-md jm:border-0 jm:bg-transparent jm:px-3 jm:py-1.5 jm:text-left jm:font-sans jm:text-sm jm:text-text',
  'jm:cursor-pointer jm:transition-colors jm:hover:bg-surface-hover',
  focusRing,
])

/** The "Selected: N" line under the calendar. */
export const dateRangeFooterVariants = /* @__PURE__ */ cva('jm:m-0 jm:border-t jm:border-border jm:px-4 jm:py-2 jm:text-sm jm:text-muted')
