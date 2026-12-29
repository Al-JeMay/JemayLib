import { cva } from 'class-variance-authority'

// Tailwind classes for every part of the Navbar. `jm:box-border` is set wherever a width and padding meet,
// because jemaylib ships no preflight, so the browser's content-box default would make those parts wider.

const focusRing = 'jm:focus-visible:ring-3 jm:focus-visible:ring-primary/40 jm:focus-visible:outline-none'

/** The `<nav>` root. In overlay mode it keeps the collapsed bar's width, so the page never moves. */
export const navbarVariants = /* @__PURE__ */ cva('jm:relative jm:h-full jm:shrink-0 jm:font-sans jm:text-sm jm:text-text', {
  variants: {
    overlay: {
      true: 'jm:w-16',
      false: '',
    },
  },
  defaultVariants: {
    overlay: false,
  },
})

/** The panel that holds the search box, the menu and the toggle button, and changes width. */
export const navbarPanelVariants = /* @__PURE__ */ cva(
  [
    'jm:box-border jm:flex jm:h-full jm:flex-col jm:gap-2 jm:overflow-hidden jm:p-2',
    'jm:border-r jm:border-border jm:bg-surface',
    'jm:motion-safe:transition-[width] jm:motion-safe:duration-200',
  ],
  {
    variants: {
      expanded: {
        true: 'jm:w-72',
        false: 'jm:w-16',
      },
      overlay: {
        true: 'jm:absolute jm:inset-y-0 jm:left-0 jm:z-40',
        false: '',
      },
    },
    compoundVariants: [{ expanded: true, overlay: true, class: 'jm:shadow-xl' }],
    defaultVariants: {
      expanded: false,
      overlay: false,
    },
  }
)

/** The scrolling area around the menu. The padding leaves room for the focus ring. */
export const navbarScrollVariants = /* @__PURE__ */ cva('jm:min-h-0 jm:flex-1 jm:overflow-x-hidden jm:overflow-y-auto jm:p-1')

/** A list of entries: the top level, or the entries inside an open group. */
export const navbarListVariants = /* @__PURE__ */ cva('jm:m-0 jm:flex jm:list-none jm:flex-col jm:gap-1 jm:p-0', {
  variants: {
    nested: {
      true: 'jm:mt-1 jm:ml-5 jm:border-l jm:border-border jm:pl-2',
      false: '',
    },
  },
  defaultVariants: {
    nested: false,
  },
})

/** One entry: a link or a group button. */
export const navbarItemVariants = /* @__PURE__ */ cva(
  [
    'jm:box-border jm:flex jm:w-full jm:items-center jm:gap-3 jm:rounded-md jm:border-0',
    'jm:text-left jm:font-sans jm:text-sm jm:no-underline',
    'jm:cursor-pointer jm:transition-colors',
    focusRing,
  ],
  {
    variants: {
      level: {
        top: 'jm:h-10',
        nested: 'jm:min-h-8 jm:px-2 jm:py-1',
      },
      collapsed: {
        true: 'jm:justify-center',
        false: '',
      },
      active: {
        true: 'jm:bg-selected-bg jm:font-semibold jm:text-primary',
        false: 'jm:bg-transparent jm:text-text jm:hover:bg-surface-hover',
      },
    },
    compoundVariants: [
      { level: 'top', collapsed: false, class: 'jm:px-3' },
      { level: 'top', active: false, class: 'jm:font-medium' },
    ],
    defaultVariants: {
      level: 'top',
      collapsed: false,
      active: false,
    },
  }
)

/** The box around an entry's icon. */
export const navbarIconSlotVariants = /* @__PURE__ */ cva('jm:inline-flex jm:size-6 jm:shrink-0 jm:items-center jm:justify-center')

/** The first letter shown for an entry without an icon. */
export const navbarInitialVariants = /* @__PURE__ */ cva(
  'jm:inline-flex jm:size-6 jm:shrink-0 jm:items-center jm:justify-center jm:rounded-full jm:bg-neutral-bg jm:text-xs jm:font-semibold jm:text-neutral-fg'
)

/** An entry's text, cut short with "…" when it does not fit. */
export const navbarLabelVariants = /* @__PURE__ */ cva('jm:min-w-0 jm:flex-1 jm:truncate')

/** The arrow on a group button, turned upside down while the group is open. */
export const navbarChevronVariants = /* @__PURE__ */ cva('jm:size-4 jm:shrink-0 jm:text-muted jm:motion-safe:transition-transform', {
  variants: {
    open: {
      true: 'jm:rotate-180',
      false: '',
    },
  },
  defaultVariants: {
    open: false,
  },
})

/** The row that holds the search box or the collapsed search button. */
export const navbarSearchVariants = /* @__PURE__ */ cva('jm:flex jm:justify-center jm:p-1')

/** The search box. */
export const navbarSearchInputVariants = /* @__PURE__ */ cva([
  'jm:box-border jm:h-9 jm:w-full jm:rounded-md jm:border jm:border-border jm:bg-field-bg jm:px-3',
  'jm:font-sans jm:text-sm jm:text-text jm:placeholder:text-muted',
  focusRing,
])

/** The text shown when the search matches nothing. */
export const navbarEmptyVariants = /* @__PURE__ */ cva('jm:m-0 jm:px-3 jm:py-2 jm:text-muted')

/** The row at the bottom that holds the toggle button. */
export const navbarFooterVariants = /* @__PURE__ */ cva('jm:flex jm:border-t jm:border-border jm:pt-2', {
  variants: {
    expanded: {
      true: 'jm:justify-end',
      false: 'jm:justify-center',
    },
  },
  defaultVariants: {
    expanded: false,
  },
})

/** The square icon buttons: the toggle, and the search button of the collapsed bar. */
export const navbarIconButtonVariants = /* @__PURE__ */ cva([
  'jm:box-border jm:inline-flex jm:size-10 jm:shrink-0 jm:items-center jm:justify-center jm:rounded-md jm:border-0',
  'jm:cursor-pointer jm:bg-transparent jm:text-text jm:transition-colors jm:hover:bg-surface-hover',
  focusRing,
])

/** The icons jemaylib draws itself. */
export const navbarSvgVariants = /* @__PURE__ */ cva('jm:size-5 jm:shrink-0')
