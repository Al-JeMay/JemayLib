import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Navbar } from './Navbar'
import type { NavbarItem } from './Navbar.types'

// Links use hash hrefs, because jsdom cannot follow a real navigation.
const menu: NavbarItem[] = [
  { id: 'home', label: 'Home', href: '#home', icon: <svg aria-hidden="true" /> },
  {
    id: 'docs',
    label: 'Documents',
    icon: <svg aria-hidden="true" />,
    items: [
      { id: 'all', label: 'All documents', href: '#docs' },
      {
        id: 'reports',
        label: 'Reports',
        items: [
          { id: 'monthly', label: 'Monthly report', href: '#monthly' },
          { id: 'yearly', label: 'Yearly summary', href: '#yearly' },
        ],
      },
    ],
  },
  { id: 'settings', label: 'Settings', items: [{ id: 'profile', label: 'Profile', href: '#profile' }] },
]

const withActiveMonthly: NavbarItem[] = [
  menu[0],
  {
    ...menu[1],
    items: [
      { id: 'all', label: 'All documents', href: '#docs' },
      {
        id: 'reports',
        label: 'Reports',
        items: [
          { id: 'monthly', label: 'Monthly report', href: '#monthly', active: true },
          { id: 'yearly', label: 'Yearly summary', href: '#yearly' },
        ],
      },
    ],
  },
  menu[2],
]

const nav = () => screen.getByRole('navigation', { name: 'Main navigation' })

describe('Navbar', () => {
  it('renders a navigation landmark with the top-level entries', () => {
    render(<Navbar dataId="nav" items={menu} />)
    expect(within(nav()).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home')
    expect(within(nav()).getByRole('button', { name: 'Documents' })).toBeInTheDocument()
    expect(within(nav()).getByRole('button', { name: 'Settings' })).toBeInTheDocument()
  })

  it('renders dataId as the data-id attribute', () => {
    render(<Navbar dataId="nav" items={menu} defaultExpanded />)
    expect(nav()).toHaveAttribute('data-id', 'nav')
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-id', 'nav-item-home')
    expect(screen.getByRole('button', { name: 'Documents' })).toHaveAttribute('data-id', 'nav-item-docs')
    expect(screen.getByRole('button', { name: 'Collapse navigation' })).toHaveAttribute('data-id', 'nav-toggle')
  })

  it('keeps the consumer className and other props on the root', () => {
    render(<Navbar dataId="nav" items={menu} className="my-nav" id="main-nav" />)
    expect(nav()).toHaveClass('my-nav')
    expect(nav()).toHaveAttribute('id', 'main-nav')
  })

  describe('collapsed', () => {
    it('starts collapsed, showing only the top-level entries without their text', () => {
      render(<Navbar dataId="nav" items={menu} />)
      expect(screen.getByRole('button', { name: 'Expand navigation' })).toBeInTheDocument()
      expect(screen.queryByText('Home')).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'All documents' })).not.toBeInTheDocument()
    })

    it('shows the label as a tooltip on each entry', () => {
      render(<Navbar dataId="nav" items={menu} />)
      expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('title', 'Home')
      expect(screen.getByRole('button', { name: 'Documents' })).toHaveAttribute('title', 'Documents')
    })

    it("shows the label's first letter for an entry without an icon", () => {
      render(<Navbar dataId="nav" items={menu} />)
      expect(within(screen.getByRole('button', { name: 'Settings' })).getByText('S')).toBeInTheDocument()
    })

    it('expands and opens the group when a group is clicked', async () => {
      const user = userEvent.setup()
      render(<Navbar dataId="nav" items={menu} />)
      await user.click(screen.getByRole('button', { name: 'Documents' }))
      expect(screen.getByRole('button', { name: 'Collapse navigation' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Documents' })).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByRole('link', { name: 'All documents' })).toBeInTheDocument()
    })
  })

  describe('expanding and collapsing', () => {
    it('expands and collapses with the toggle button', async () => {
      const user = userEvent.setup()
      render(<Navbar dataId="nav" items={menu} />)
      await user.click(screen.getByRole('button', { name: 'Expand navigation' }))
      expect(screen.getByText('Home')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Collapse navigation' }))
      expect(screen.queryByText('Home')).not.toBeInTheDocument()
    })

    it('starts expanded with defaultExpanded', () => {
      render(<Navbar dataId="nav" items={menu} defaultExpanded />)
      expect(screen.getByText('Home')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Collapse navigation' })).toBeInTheDocument()
    })

    it('reports the change and waits for the parent when expanded is controlled', async () => {
      const user = userEvent.setup()
      const onExpandedChange = vi.fn()
      render(<Navbar dataId="nav" items={menu} expanded={false} onExpandedChange={onExpandedChange} />)
      await user.click(screen.getByRole('button', { name: 'Expand navigation' }))
      expect(onExpandedChange).toHaveBeenCalledWith(true)
      expect(screen.getByRole('button', { name: 'Expand navigation' })).toBeInTheDocument()
    })

    it('follows the expanded prop when the parent changes it', () => {
      const { rerender } = render(<Navbar dataId="nav" items={menu} expanded={false} />)
      rerender(<Navbar dataId="nav" items={menu} expanded />)
      expect(screen.getByText('Home')).toBeInTheDocument()
    })
  })

  describe('groups', () => {
    it('opens and closes a group when its button is clicked', async () => {
      const user = userEvent.setup()
      render(<Navbar dataId="nav" items={menu} defaultExpanded />)
      const documents = screen.getByRole('button', { name: 'Documents' })
      expect(documents).toHaveAttribute('aria-expanded', 'false')
      expect(screen.queryByRole('link', { name: 'All documents' })).not.toBeInTheDocument()

      await user.click(documents)
      expect(documents).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByRole('link', { name: 'All documents' })).toBeInTheDocument()

      await user.click(documents)
      expect(documents).toHaveAttribute('aria-expanded', 'false')
      expect(screen.queryByRole('link', { name: 'All documents' })).not.toBeInTheDocument()
    })

    it('opens nested groups one level at a time and keeps other groups as they are', async () => {
      const user = userEvent.setup()
      render(<Navbar dataId="nav" items={menu} defaultExpanded />)
      await user.click(screen.getByRole('button', { name: 'Documents' }))
      await user.click(screen.getByRole('button', { name: 'Settings' }))
      expect(screen.queryByRole('link', { name: 'Monthly report' })).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Reports' }))
      expect(screen.getByRole('link', { name: 'Monthly report' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument()
    })

    it('gives the child list a data-id', async () => {
      const user = userEvent.setup()
      render(<Navbar dataId="nav" items={menu} defaultExpanded />)
      await user.click(screen.getByRole('button', { name: 'Documents' }))
      expect(screen.getByRole('link', { name: 'All documents' }).closest('ul')).toHaveAttribute('data-id', 'nav-items-docs')
    })
  })

  describe('active entry', () => {
    it('marks the active link as the current page and opens the groups around it', () => {
      render(<Navbar dataId="nav" items={withActiveMonthly} defaultExpanded />)
      expect(screen.getByRole('link', { name: 'Monthly report' })).toHaveAttribute('aria-current', 'page')
      expect(screen.getByRole('button', { name: 'Documents' })).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByRole('button', { name: 'Reports' })).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
    })

    it('marks the top-level group that holds the active entry in the collapsed bar', () => {
      render(<Navbar dataId="nav" items={withActiveMonthly} />)
      expect(screen.getByRole('button', { name: 'Documents' })).toHaveAttribute('data-active', 'true')
      expect(screen.getByRole('button', { name: 'Settings' })).not.toHaveAttribute('data-active')
    })

    it('opens the groups of a newly active entry when the menu changes', () => {
      const { rerender } = render(<Navbar dataId="nav" items={menu} defaultExpanded />)
      expect(screen.queryByRole('link', { name: 'Monthly report' })).not.toBeInTheDocument()
      rerender(<Navbar dataId="nav" items={withActiveMonthly} defaultExpanded />)
      expect(screen.getByRole('link', { name: 'Monthly report' })).toHaveAttribute('aria-current', 'page')
    })
  })

  describe('links', () => {
    it('calls onNavigate with the entry when a link is clicked', async () => {
      const user = userEvent.setup()
      const onNavigate = vi.fn()
      render(<Navbar dataId="nav" items={menu} onNavigate={onNavigate} />)
      await user.click(screen.getByRole('link', { name: 'Home' }))
      expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: 'home', href: '#home' }), expect.anything())
    })

    it('renders links with renderLink', () => {
      render(
        <Navbar
          dataId="nav"
          items={menu}
          defaultExpanded
          renderLink={({ href, children, ...props }) => (
            <a {...props} href={`/app${href}`} data-router="true">
              {children}
            </a>
          )}
        />
      )
      const home = screen.getByRole('link', { name: 'Home' })
      expect(home).toHaveAttribute('href', '/app#home')
      expect(home).toHaveAttribute('data-router', 'true')
      expect(home).toHaveAttribute('data-id', 'nav-item-home')
    })
  })

  describe('overlay', () => {
    function renderOverlay() {
      render(
        <>
          <Navbar dataId="nav" items={menu} overlay defaultExpanded />
          <button type="button">Outside</button>
        </>
      )
      return userEvent.setup()
    }

    it('collapses when the user clicks outside it', async () => {
      const user = renderOverlay()
      await user.click(screen.getByRole('button', { name: 'Outside' }))
      expect(screen.getByRole('button', { name: 'Expand navigation' })).toBeInTheDocument()
    })

    it('stays open when the user clicks inside it', async () => {
      const user = renderOverlay()
      await user.click(screen.getByRole('button', { name: 'Documents' }))
      expect(screen.getByRole('button', { name: 'Collapse navigation' })).toBeInTheDocument()
    })

    it('collapses on Escape and moves focus to the toggle button', async () => {
      const user = renderOverlay()
      await user.click(screen.getByRole('button', { name: 'Documents' }))
      await user.keyboard('{Escape}')
      expect(screen.getByRole('button', { name: 'Expand navigation' })).toHaveFocus()
    })

    it('collapses on Escape without moving focus when focus is elsewhere on the page', async () => {
      const user = renderOverlay()
      await user.keyboard('{Escape}')
      expect(screen.getByRole('button', { name: 'Expand navigation' })).not.toHaveFocus()
      expect(screen.queryByText('Home')).not.toBeInTheDocument()
    })

    it('collapses after a link is clicked', async () => {
      const user = renderOverlay()
      await user.click(screen.getByRole('link', { name: 'Home' }))
      expect(screen.getByRole('button', { name: 'Expand navigation' })).toBeInTheDocument()
    })

    it('stays open on an outside click when overlay is off', async () => {
      const user = userEvent.setup()
      render(
        <>
          <Navbar dataId="nav" items={menu} defaultExpanded />
          <button type="button">Outside</button>
        </>
      )
      await user.click(screen.getByRole('button', { name: 'Outside' }))
      await user.keyboard('{Escape}')
      expect(screen.getByRole('button', { name: 'Collapse navigation' })).toBeInTheDocument()
    })
  })

  describe('search', () => {
    it('has no search box unless searchable is set', () => {
      render(<Navbar dataId="nav" items={menu} defaultExpanded />)
      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    })

    it('filters the menu and opens the groups that hold a match', async () => {
      const user = userEvent.setup()
      const onSearch = vi.fn()
      render(<Navbar dataId="nav" items={menu} defaultExpanded searchable onSearch={onSearch} />)
      await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'month')
      expect(screen.getByRole('link', { name: 'Monthly report' })).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Home' })).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Yearly summary' })).not.toBeInTheDocument()
      expect(onSearch).toHaveBeenLastCalledWith('month')
    })

    it('says so when nothing matches', async () => {
      const user = userEvent.setup()
      render(<Navbar dataId="nav" items={menu} defaultExpanded searchable />)
      await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'invoices')
      expect(screen.getByText('No matches')).toBeInTheDocument()
    })

    it('expands and focuses the search box from the collapsed search button', async () => {
      const user = userEvent.setup()
      render(<Navbar dataId="nav" items={menu} searchable />)
      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Search' }))
      expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveFocus()
    })
  })

  it('uses translated labels', () => {
    render(<Navbar dataId="nav" items={menu} searchable labels={{ navigation: 'Navigasi utama', expand: 'Kembangkan', search: 'Cari' }} />)
    expect(screen.getByRole('navigation', { name: 'Navigasi utama' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Kembangkan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cari' })).toBeInTheDocument()
  })
})
