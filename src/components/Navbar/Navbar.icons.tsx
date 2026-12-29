import { cx } from 'class-variance-authority'
import { navbarSvgVariants } from './Navbar.variants'

// Simple line icons drawn for jemaylib. They take the text colour, and screen readers skip them:
// the button or link around each one carries the name.

const svgProps = {
  'aria-hidden': true,
  focusable: 'false',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** An arrow pointing down. */
export function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg {...svgProps} className={cx(navbarSvgVariants(), className)}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

/** A magnifying glass. */
export function SearchIcon() {
  return (
    <svg {...svgProps} className={navbarSvgVariants()}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

/** Two arrows pointing the way the Navbar will move: left to collapse, right to expand. */
export function PanelToggleIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg {...svgProps} className={navbarSvgVariants()}>
      {expanded ? <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" /> : <path d="m6 17 5-5-5-5M13 17l5-5-5-5" />}
    </svg>
  )
}
