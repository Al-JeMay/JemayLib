import preview from '../../../.storybook/preview'
import { fn } from 'storybook/test'
import { Navbar } from '../Navbar/Navbar'
import { Homebar } from './Homebar'
import type { HomebarPanel, HomebarProduct } from './Homebar.types'

// Story-only icons. Apps pass their own icons (any React element); draw them with currentColor.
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
const ShieldIcon = () => (
  <svg {...iconProps}>
    <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z" />
  </svg>
)
const ClipboardIcon = () => (
  <svg {...iconProps}>
    <path d="M9 4H6v17h12V4h-3" />
    <path d="M9 3h6v3H9zM9 13l2 2 4-4" />
  </svg>
)
const HelpIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01" />
  </svg>
)

const home = { label: 'Home', href: '#home', icon: <HomeIcon /> }

const products: HomebarProduct[] = [
  { id: 'documents', label: 'Documents', href: '#documents', icon: <FileIcon />, current: true },
  { id: 'risk', label: 'Risk', href: '#risk', icon: <ShieldIcon /> },
  { id: 'audits', label: 'Audits', href: '#audits', icon: <ClipboardIcon /> },
  // No icon: the first letter of the label is shown.
  { id: 'training', label: 'Training', href: '#training' },
]

const panels: HomebarPanel[] = [
  {
    id: 'help',
    label: 'Help',
    icon: <HelpIcon />,
    content: (
      <>
        <p style={{ margin: '0 0 12px' }}>Guides and answers for the product you are in.</p>
        <p style={{ margin: 0 }}>
          <a href="#guides" style={{ color: 'inherit' }}>
            Read the guides
          </a>
        </p>
      </>
    ),
  },
]

const meta = preview.meta({
  title: 'Components/Homebar',
  component: Homebar,
  parameters: { layout: 'padded' },
  args: {
    dataId: 'story-homebar',
    home,
    products,
    user: { name: 'Jamie Rivera', detail: 'Last login 31 Dec 2026, 09:12' },
    panels,
    onLogout: fn(),
    onOpenPanelChange: fn(),
  },
  argTypes: {
    home: { control: false },
    products: { control: false },
    panels: { control: false },
    renderLink: { control: false },
  },
  // A fixed-height page, so the Homebar has a height to fill and content to sit beside.
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'flex',
          height: 480,
          maxWidth: 820,
          border: '1px solid #cbd5e1',
          background: '#ffffff',
          color: '#0f172a',
          fontFamily: 'system-ui',
        }}
      >
        <Story />
        <main style={{ flex: 1, padding: 16 }}>
          <h1 style={{ margin: 0, fontSize: 18 }}>Page content</h1>
          <p>The Homebar sits beside this content, and its panels open over it.</p>
        </main>
      </div>
    ),
  ],
})

export const Default = meta.story({})

/** The avatar's panel, open at the start. Click outside or press Escape to close it. */
export const UserPanel = meta.story({
  args: { defaultOpenPanel: 'user' },
})

/** An extra panel, open at the start, with the app's own content. */
export const WithHelp = meta.story({
  args: { defaultOpenPanel: 'help' },
})

/** The Homebar switches products; the Navbar beside it moves between the pages of the current one. */
export const WithNavbar = meta.story({
  render: (args) => (
    <>
      <Homebar {...args} />
      <Navbar
        dataId="story-navbar"
        overlay
        items={[
          { id: 'all', label: 'All documents', href: '#all', icon: <FileIcon />, active: true },
          { id: 'reviews', label: 'Reviews', href: '#reviews', icon: <ClipboardIcon /> },
        ]}
      />
    </>
  ),
})
