import { homebarSvgVariants } from './Homebar.variants'

// A simple line icon drawn for jemaylib. It takes the text colour, and screen readers skip it:
// the button around it carries the name.

/** A door with an arrow leaving it. */
export function LogOutIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={homebarSvgVariants()}
    >
      <path d="M14 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8" />
      <path d="M10 12h10m-3-3 3 3-3 3" />
    </svg>
  )
}
