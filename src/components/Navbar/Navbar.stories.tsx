import preview from '../../../.storybook/preview'
import { fn } from 'storybook/test'
import { Navbar } from './Navbar'
import type { NavbarItem } from './Navbar.types'

// Story-only icons. Apps pass their own icons (any React element) in `icon`.
const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  width: 20,
  height: 20,
} as const

const HomeIcon = () => (
  <svg {...iconProps}>
    <path d="M3 11 12 4l9 7" />
    <path d="M5 10v10h14V10" />
  </svg>
)
const FileIcon = () => (
  <svg {...iconProps}>
    <path d="M14 3H6v18h12V7z" />
    <path d="M14 3v4h4" />
  </svg>
)
const ChartIcon = () => (
  <svg {...iconProps}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
)

const menu: NavbarItem[] = [
  { id: 'home', label: 'Home', href: '#home', icon: <HomeIcon /> },
  {
    id: 'documents',
    label: 'Documents',
    icon: <FileIcon />,
    items: [
      { id: 'all', label: 'All documents', href: '#documents' },
      { id: 'drafts', label: 'My drafts', href: '#drafts' },
      {
        id: 'archive',
        label: 'Archive',
        items: [
          { id: 'archive-2025', label: '2025', href: '#archive-2025' },
          { id: 'archive-2024', label: '2024', href: '#archive-2024' },
        ],
      },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <ChartIcon />,
    items: [
      { id: 'monthly', label: 'Monthly report', href: '#monthly' },
      { id: 'yearly', label: 'Yearly summary', href: '#yearly' },
    ],
  },
  { id: 'settings', label: 'Settings', items: [{ id: 'profile', label: 'Profile', href: '#profile' }] },
]

const menuOnMonthly: NavbarItem[] = menu.map((item) =>
  item.id === 'reports' ? { ...item, items: item.items?.map((child) => (child.id === 'monthly' ? { ...child, active: true } : child)) } : item
)

const meta = preview.meta({
  title: 'Components/Navbar',
  component: Navbar,
  parameters: { layout: 'padded' },
  args: { dataId: 'story-navbar', items: menu, onNavigate: fn(), onExpandedChange: fn(), onSearch: fn() },
  argTypes: {
    items: { control: false },
    renderLink: { control: false },
  },
  // A fixed-height page, so the Navbar has a height to fill and content to sit beside.
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'flex',
          height: 420,
          maxWidth: 760,
          border: '1px solid #cbd5e1',
          background: '#ffffff',
          color: '#0f172a',
          fontFamily: 'system-ui',
        }}
      >
        <Story />
        <main style={{ flex: 1, padding: 16 }}>
          <h1 style={{ margin: 0, fontSize: 18 }}>Page content</h1>
          <p>The Navbar sits beside this content.</p>
        </main>
      </div>
    ),
  ],
})

export const Collapsed = meta.story({})

export const Expanded = meta.story({
  args: { defaultExpanded: true },
})

export const ActivePage = meta.story({
  args: { items: menuOnMonthly, defaultExpanded: true },
})

export const WithSearch = meta.story({
  args: { searchable: true, defaultExpanded: true },
})

/** The collapsed bar keeps its place, and the expanded Navbar opens over the page. Click outside or press Escape to close it. */
export const Overlay = meta.story({
  args: { overlay: true, searchable: true },
})
