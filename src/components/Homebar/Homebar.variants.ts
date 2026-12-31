import { cva } from 'class-variance-authority'

// Tailwind classes for every part of the Homebar. `jm:box-border` is set wherever a width and padding meet,
// because jemaylib ships no preflight, so the browser's content-box default would make those parts wider.

// Tailwind v4 has no ring offset, so focus is an outline drawn a little away from the circle.
const focusOutline = 'jm:focus-visible:outline-2 jm:focus-visible:outline-offset-2 jm:focus-visible:outline-solid jm:focus-visible:outline-on-rail'

/** The root. It keeps the Homebar's layers to itself, and goes above the page while a panel is open. */
export const homebarVariants = /* @__PURE__ */ cva('jm:relative jm:isolate jm:h-full jm:w-18 jm:shrink-0 jm:font-sans jm:text-sm', {
  variants: {
    open: {
      true: 'jm:z-50',
      false: '',
    },
  },
  defaultVariants: {
    open: false,
  },
})

/**
 * The bar: products at the top, the panel buttons and the avatar at the bottom. The bottom padding fits the tab under
 * the avatar: 8 px of pill and a 24 px corner.
 */
export const homebarRailVariants = /* @__PURE__ */ cva([
  'jm:relative jm:z-10 jm:box-border jm:flex jm:h-full jm:w-full jm:flex-col jm:items-center jm:justify-between jm:gap-6 jm:pt-6 jm:pb-8',
  'jm:rounded-tr-[2.5rem] jm:bg-rail jm:text-on-rail',
])

/** The `<nav>` with the home link and the products. The padding leaves room for the focus outline. */
export const homebarNavVariants = /* @__PURE__ */ cva(
  'jm:box-border jm:flex jm:min-h-0 jm:w-full jm:flex-col jm:items-center jm:gap-3 jm:overflow-y-auto jm:py-1'
)

/** The short line between the home link and the products. */
export const homebarDividerVariants = /* @__PURE__ */ cva('jm:h-0.5 jm:w-8 jm:shrink-0 jm:rounded-full jm:bg-on-rail/40')

/** The list of products. */
export const homebarListVariants = /* @__PURE__ */ cva('jm:m-0 jm:flex jm:list-none jm:flex-col jm:items-center jm:gap-3 jm:p-0')

/** The group at the bottom: the panel buttons, then the avatar. */
export const homebarBottomVariants = /* @__PURE__ */ cva('jm:flex jm:w-full jm:flex-col jm:items-center jm:gap-4')

/** The full-width row around one bottom button, so the tab can reach the bar's edge. */
export const homebarSlotVariants = /* @__PURE__ */ cva('jm:relative jm:flex jm:w-full jm:justify-center')

/** One circle: the home link, a product, a panel button or the avatar. */
export const homebarItemVariants = /* @__PURE__ */ cva(
  [
    'jm:relative jm:box-border jm:inline-flex jm:size-10 jm:shrink-0 jm:items-center jm:justify-center jm:overflow-hidden',
    'jm:rounded-full jm:border-2 jm:border-on-rail jm:p-0',
    'jm:font-sans jm:text-sm jm:font-semibold jm:no-underline jm:transition-colors',
    focusOutline,
  ],
  {
    variants: {
      selected: {
        true: 'jm:bg-on-rail jm:text-rail',
        false: 'jm:bg-transparent jm:text-on-rail',
      },
      interactive: {
        true: 'jm:cursor-pointer',
        false: '',
      },
    },
    compoundVariants: [{ selected: false, interactive: true, class: 'jm:hover:bg-on-rail/20' }],
    defaultVariants: {
      selected: false,
      interactive: true,
    },
  }
)

/** The box around an item's icon. */
export const homebarIconSlotVariants = /* @__PURE__ */ cva('jm:inline-flex jm:size-6 jm:items-center jm:justify-center')

/** The avatar photo, filling its circle. */
export const homebarPhotoVariants = /* @__PURE__ */ cva('jm:size-full jm:rounded-full jm:object-cover')

/** The pill behind the active bottom button, joining it to its panel. */
export const homebarTabVariants = /* @__PURE__ */ cva(
  'jm:pointer-events-none jm:absolute jm:top-1/2 jm:right-0 jm:left-2 jm:h-14 jm:-translate-y-1/2 jm:rounded-l-full jm:bg-rail-panel'
)

/**
 * The concave corners above and below the tab, where the bar's edge curves into it: the panel colour with a
 * transparent quarter circle cut out. Written out in full, because Tailwind reads class names from the source and
 * cannot see one built from a variable.
 */
export const homebarTabCornerVariants = /* @__PURE__ */ cva('jm:absolute jm:right-0 jm:size-6', {
  variants: {
    side: {
      top: 'jm:bottom-full jm:bg-[radial-gradient(circle_at_0_0,transparent_1.5rem,var(--jm-color-rail-panel)_calc(1.5rem_+_0.5px))]',
      bottom: 'jm:top-full jm:bg-[radial-gradient(circle_at_0_100%,transparent_1.5rem,var(--jm-color-rail-panel)_calc(1.5rem_+_0.5px))]',
    },
  },
  defaultVariants: {
    side: 'top',
  },
})

/**
 * The open panel, a non-modal `<dialog open>`. It sits behind the bar and shows to its right; 336 px wide, the bar
 * included. The first line undoes the browser's own dialog styles: centred, sized to fit, with a border and padding.
 */
export const homebarPanelVariants = /* @__PURE__ */ cva([
  'jm:m-0 jm:h-full jm:max-h-none jm:max-w-none jm:border-0 jm:p-0',
  'jm:absolute jm:top-0 jm:right-auto jm:left-0 jm:box-border jm:w-84 jm:pl-18',
  'jm:rounded-tr-[2.5rem] jm:bg-rail-panel jm:text-on-rail jm:shadow-xl jm:outline-none',
])

/** The scrolling area inside the panel. */
export const homebarPanelBodyVariants = /* @__PURE__ */ cva('jm:box-border jm:flex jm:h-full jm:flex-col jm:gap-4 jm:overflow-y-auto jm:p-6')

/** The heading of an extra panel. */
export const homebarHeadingVariants = /* @__PURE__ */ cva('jm:m-0 jm:text-lg jm:font-semibold')

/** The user panel's column: large avatar, name and detail, Log out. */
export const homebarUserVariants = /* @__PURE__ */ cva('jm:flex jm:flex-col jm:items-center jm:gap-4 jm:pt-4 jm:text-center')

/** The large avatar in the user panel. */
export const homebarAvatarVariants = /* @__PURE__ */ cva(
  'jm:box-border jm:inline-flex jm:size-20 jm:items-center jm:justify-center jm:overflow-hidden jm:rounded-full jm:border-2 jm:border-on-rail jm:text-2xl jm:font-semibold'
)

/** The user's name in the user panel. */
export const homebarNameVariants = /* @__PURE__ */ cva('jm:m-0 jm:text-base jm:font-semibold')

/** The detail line under the name. */
export const homebarDetailVariants = /* @__PURE__ */ cva('jm:m-0 jm:mt-1 jm:text-on-rail/80')

/** The Log out button. */
export const homebarLogoutVariants = /* @__PURE__ */ cva([
  'jm:box-border jm:inline-flex jm:h-10 jm:items-center jm:gap-2 jm:rounded-full jm:border-2 jm:border-on-rail jm:px-4',
  'jm:cursor-pointer jm:bg-transparent jm:font-sans jm:text-sm jm:font-semibold jm:text-on-rail',
  'jm:transition-colors jm:hover:bg-on-rail/20',
  focusOutline,
])

/** The icons jemaylib draws itself. */
export const homebarSvgVariants = /* @__PURE__ */ cva('jm:size-5 jm:shrink-0')

/** A label only screen readers hear: the avatar button's name, and the name of a product that is neither a link nor a button. */
export const homebarHiddenLabelVariants = /* @__PURE__ */ cva('jm:sr-only')
