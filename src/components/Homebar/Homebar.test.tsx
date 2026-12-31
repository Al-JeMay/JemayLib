import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Homebar } from './Homebar'
import type { HomebarPanel, HomebarProduct, HomebarProps } from './Homebar.types'

// Links use hash hrefs, because jsdom cannot follow a real navigation.
const home = { label: 'Home', href: '#home', icon: <svg aria-hidden="true" /> }
const products: HomebarProduct[] = [
  { id: 'risk', label: 'Risk', href: '#risk', current: true, icon: <svg aria-hidden="true" /> },
  { id: 'users', label: 'Users', href: '#users', icon: <svg aria-hidden="true" /> },
]
const user = { name: 'Jamie Rivera', detail: 'Last login 31 Dec 2026' }
const panels: HomebarPanel[] = [{ id: 'help', label: 'Help', icon: <svg aria-hidden="true" />, content: <p>Help text</p> }]

function barTree(props: Partial<HomebarProps> = {}) {
  return (
    <>
      <Homebar dataId="bar" home={home} products={products} user={user} panels={panels} {...props} />
      <button type="button">Outside</button>
    </>
  )
}

const renderBar = (props: Partial<HomebarProps> = {}) => render(barTree(props))

const userButton = () => screen.getByRole('button', { name: 'Jamie Rivera' })
const helpButton = () => screen.getByRole('button', { name: 'Help' })

describe('Homebar', () => {
  it('renders dataId as the data-id attribute', () => {
    renderBar()
    expect(screen.getByRole('navigation', { name: 'Products' }).closest('[data-id="bar"]')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-id', 'bar-home')
    expect(screen.getByRole('link', { name: 'Risk' })).toHaveAttribute('data-id', 'bar-product-risk')
    expect(userButton()).toHaveAttribute('data-id', 'bar-button-user')
    expect(helpButton()).toHaveAttribute('data-id', 'bar-button-help')
  })

  it('keeps the consumer className and other props on the root', () => {
    renderBar({ className: 'my-bar', id: 'main-bar' })
    const root = screen.getByRole('navigation', { name: 'Products' }).closest('[data-id="bar"]')
    expect(root).toHaveClass('my-bar')
    expect(root).toHaveAttribute('id', 'main-bar')
  })

  describe('home and products', () => {
    it('lists the home link and the products in a Products navigation', () => {
      renderBar()
      const nav = screen.getByRole('navigation', { name: 'Products' })
      expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home')
      expect(within(nav).getByRole('link', { name: 'Risk' })).toHaveAttribute('href', '#risk')
      expect(within(nav).getByRole('link', { name: 'Users' })).toHaveAttribute('title', 'Users')
    })

    it('marks the current product as the current page', () => {
      renderBar()
      expect(screen.getByRole('link', { name: 'Risk' })).toHaveAttribute('aria-current', 'page')
      expect(screen.getByRole('link', { name: 'Users' })).not.toHaveAttribute('aria-current')
    })

    it('makes a product with onClick and no href a button', async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()
      renderBar({ products: [{ id: 'reports', label: 'Reports', onClick }] })
      await user.click(screen.getByRole('button', { name: 'Reports' }))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('shows a product with neither href nor onClick without making it clickable', () => {
      renderBar({ products: [{ id: 'soon', label: 'Coming soon' }] })
      expect(screen.queryByRole('link', { name: 'Coming soon' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Coming soon' })).not.toBeInTheDocument()
      expect(screen.getByText('Coming soon')).toBeInTheDocument()
    })

    it("shows the label's first letter for a product without an icon", () => {
      renderBar({ products: [{ id: 'users', label: 'Users', href: '#users' }] })
      expect(within(screen.getByRole('link', { name: 'Users' })).getByText('U')).toBeInTheDocument()
    })

    it('renders the links with renderLink', () => {
      renderBar({
        renderLink: ({ href, children, ...props }) => (
          <a {...props} href={`/app${href}`} data-router="true">
            {children}
          </a>
        ),
      })
      expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-router', 'true')
      expect(screen.getByRole('link', { name: 'Risk' })).toHaveAttribute('href', '/app#risk')
      expect(screen.getByRole('link', { name: 'Risk' })).toHaveAttribute('data-id', 'bar-product-risk')
    })
  })

  describe('user panel', () => {
    it("shows the user's initials on a closed avatar button", () => {
      renderBar()
      expect(within(userButton()).getByText('JR')).toBeInTheDocument()
      // Named by hidden text rather than aria-label, so the initials read as a picture of the user, not as a
      // visible label that differs from the name (WCAG 2.5.3, axe's label-content-name-mismatch).
      expect(userButton()).not.toHaveAttribute('aria-label')
      expect(userButton()).toHaveAttribute('aria-expanded', 'false')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('opens the user panel with the name and detail, and moves focus to it', async () => {
      const u = userEvent.setup()
      renderBar()
      await u.click(userButton())
      const panel = screen.getByRole('dialog', { name: 'Account' })
      expect(panel).toHaveAttribute('data-id', 'bar-panel-user')
      expect(within(panel).getByText('Jamie Rivera')).toBeInTheDocument()
      expect(within(panel).getByText('Last login 31 Dec 2026')).toBeInTheDocument()
      // The large avatar sits beside the name, so screen readers skip it.
      expect(within(panel).queryByRole('img')).not.toBeInTheDocument()
      expect(panel).toHaveFocus()
      expect(userButton()).toHaveAttribute('aria-expanded', 'true')
    })

    it('closes the panel when its button is clicked again', async () => {
      const u = userEvent.setup()
      renderBar()
      await u.click(userButton())
      await u.click(userButton())
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(userButton()).toHaveAttribute('aria-expanded', 'false')
    })

    it('calls onLogout from the Log out button', async () => {
      const u = userEvent.setup()
      const onLogout = vi.fn()
      renderBar({ onLogout, defaultOpenPanel: 'user' })
      await u.click(screen.getByRole('button', { name: 'Log out' }))
      expect(onLogout).toHaveBeenCalledTimes(1)
      expect(screen.getByRole('button', { name: 'Log out' })).toHaveAttribute('data-id', 'bar-logout')
    })

    it('has no Log out button without onLogout', () => {
      renderBar({ defaultOpenPanel: 'user' })
      expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument()
    })

    it('shows the photo, and the initials once the photo fails to load', () => {
      const { container } = renderBar({ user: { ...user, avatarUrl: 'https://example.test/me.png' } })
      const photo = container.querySelector('img')
      expect(photo).toHaveAttribute('src', 'https://example.test/me.png')
      expect(photo).toHaveAttribute('alt', '')
      expect(userButton()).toContainElement(photo)
      fireEvent.error(photo as HTMLImageElement)
      expect(container.querySelector('img')).toBeNull()
      expect(within(userButton()).getByText('JR')).toBeInTheDocument()
    })
  })

  describe('extra panels', () => {
    it('opens a panel with its content and closes the user panel', async () => {
      const u = userEvent.setup()
      renderBar()
      await u.click(userButton())
      await u.click(helpButton())
      const panel = screen.getByRole('dialog', { name: 'Help' })
      expect(panel).toHaveAttribute('data-id', 'bar-panel-help')
      expect(within(panel).getByText('Help text')).toBeInTheDocument()
      expect(screen.getAllByRole('dialog')).toHaveLength(1)
      expect(userButton()).toHaveAttribute('aria-expanded', 'false')
    })

    it("opens the user panel for openPanel 'user', not a passed panel with that id", () => {
      renderBar({ openPanel: 'user', panels: [...panels, { id: 'user', label: 'Sneaky', icon: null, content: 'Sneaky content' }] })
      const panel = screen.getByRole('dialog', { name: 'Account' })
      expect(within(panel).getByText('Jamie Rivera')).toBeInTheDocument()
      expect(screen.queryByText('Sneaky content')).not.toBeInTheDocument()
    })

    it('points the open button at its panel with aria-controls', async () => {
      const u = userEvent.setup()
      renderBar()
      expect(helpButton()).not.toHaveAttribute('aria-controls')
      await u.click(helpButton())
      const panelId = screen.getByRole('dialog', { name: 'Help' }).id
      expect(panelId).not.toBe('')
      expect(helpButton()).toHaveAttribute('aria-controls', panelId)
    })

    it('ignores a panel with the id user', () => {
      renderBar({ panels: [...panels, { id: 'user', label: 'Sneaky', icon: null, content: 'x' }] })
      expect(screen.queryByRole('button', { name: 'Sneaky' })).not.toBeInTheDocument()
    })
  })

  // On a server-rendered page the photo can fail before React listens for its error event. The test makes every
  // image look already finished and broken, the state the browser leaves it in.
  describe('a photo that finished loading before the Homebar could listen', () => {
    const decode = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'decode')
    const fakeFinishedImage = (decodeResult: () => Promise<void>) => {
      vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
      vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0)
      Object.defineProperty(HTMLImageElement.prototype, 'decode', { configurable: true, value: decodeResult })
    }
    afterEach(() => {
      vi.restoreAllMocks()
      if (decode) Object.defineProperty(HTMLImageElement.prototype, 'decode', decode)
      else delete (HTMLImageElement.prototype as Partial<HTMLImageElement>).decode
    })

    it('shows the initials when the photo is broken', async () => {
      fakeFinishedImage(() => Promise.reject(new Error('broken')))
      const { container } = renderBar({ user: { ...user, avatarUrl: 'https://example.test/missing.png' } })
      await waitFor(() => expect(container.querySelector('img')).toBeNull())
      expect(within(userButton()).getByText('JR')).toBeInTheDocument()
    })

    it('keeps a photo that has no natural size but is not broken, such as some SVGs', async () => {
      fakeFinishedImage(() => Promise.resolve())
      const { container } = renderBar({ user: { ...user, avatarUrl: 'https://example.test/me.svg' } })
      await new Promise((resolve) => setTimeout(resolve, 0))
      expect(container.querySelector('img')).toHaveAttribute('src', 'https://example.test/me.svg')
    })
  })

  describe('closing', () => {
    it('closes on Escape and moves focus back to the button that opened it', async () => {
      const u = userEvent.setup()
      renderBar()
      await u.click(helpButton())
      await u.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(helpButton()).toHaveFocus()
    })

    it('closes on Escape without moving focus when focus is elsewhere on the page', async () => {
      const u = userEvent.setup()
      renderBar({ defaultOpenPanel: 'help' })
      await u.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(helpButton()).not.toHaveFocus()
    })

    it('closes on a click outside but not on a click inside the panel', async () => {
      const u = userEvent.setup()
      renderBar()
      await u.click(helpButton())
      await u.click(screen.getByText('Help text'))
      expect(screen.getByRole('dialog', { name: 'Help' })).toBeInTheDocument()
      await u.click(screen.getByRole('button', { name: 'Outside' }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('stays open when the user presses something the panel content shows in a portal', async () => {
      const u = userEvent.setup()
      // Such as the list of a select or a date picker's calendar, which libraries draw at the end of the page.
      const PortalContent = () => createPortal(<button type="button">Portal option</button>, document.body)
      renderBar({ panels: [{ ...panels[0], content: <PortalContent /> }], defaultOpenPanel: 'help' })
      await u.click(screen.getByRole('button', { name: 'Portal option' }))
      expect(screen.getByRole('dialog', { name: 'Help' })).toBeInTheDocument()
      // A press that really is outside still closes it.
      await u.click(screen.getByRole('button', { name: 'Outside' }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('closes when a product button is clicked', async () => {
      const u = userEvent.setup()
      const onClick = vi.fn()
      renderBar({ products: [{ id: 'reports', label: 'Reports', onClick }], defaultOpenPanel: 'help' })
      await u.click(screen.getByRole('button', { name: 'Reports' }))
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('leaves Escape alone when the panel content has already used it', async () => {
      const u = userEvent.setup()
      // Such as a combobox in the content closing its own list.
      const content = (
        <input
          aria-label="Search help"
          onKeyDown={(event) => {
            if (event.key === 'Escape') event.preventDefault()
          }}
        />
      )
      renderBar({ panels: [{ ...panels[0], content }], defaultOpenPanel: 'help' })
      await u.click(screen.getByRole('textbox', { name: 'Search help' }))
      await u.keyboard('{Escape}')
      expect(screen.getByRole('dialog', { name: 'Help' })).toBeInTheDocument()
    })

    it('stops listening once the panel has closed', async () => {
      const u = userEvent.setup()
      renderBar()
      await u.click(helpButton())
      await u.click(helpButton())
      // A listener left behind would still close "Help" and pull focus back to its button.
      const users = screen.getByRole('link', { name: 'Users' })
      users.focus()
      await u.keyboard('{Escape}')
      expect(users).toHaveFocus()
    })

    it('stops listening when it unmounts', async () => {
      const u = userEvent.setup()
      const onOpenPanelChange = vi.fn()
      const { unmount } = renderBar({ defaultOpenPanel: 'help', onOpenPanelChange })
      unmount()
      await u.keyboard('{Escape}')
      expect(onOpenPanelChange).not.toHaveBeenCalled()
    })

    it('closes when a product link is clicked', async () => {
      const u = userEvent.setup()
      renderBar({ defaultOpenPanel: 'help' })
      await u.click(screen.getByRole('link', { name: 'Users' }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  describe('open panel state', () => {
    it('starts with defaultOpenPanel open, without moving focus', () => {
      renderBar({ defaultOpenPanel: 'user' })
      expect(screen.getByRole('dialog', { name: 'Account' })).toBeInTheDocument()
      expect(document.body).toHaveFocus()
    })

    it('reports the change and waits for the parent when openPanel is controlled', async () => {
      const u = userEvent.setup()
      const onOpenPanelChange = vi.fn()
      renderBar({ openPanel: 'help', onOpenPanelChange })
      expect(screen.getByRole('dialog', { name: 'Help' })).toBeInTheDocument()
      await u.click(userButton())
      expect(onOpenPanelChange).toHaveBeenCalledWith('user')
      expect(screen.getByRole('dialog', { name: 'Help' })).toBeInTheDocument()
    })

    it('keeps openPanel={null} closed until the parent opens a panel', async () => {
      const u = userEvent.setup()
      const onOpenPanelChange = vi.fn()
      // null is the parent's "none", so the Homebar's own state, started by defaultOpenPanel, must not show through.
      renderBar({ openPanel: null, defaultOpenPanel: 'help', onOpenPanelChange })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      await u.click(userButton())
      expect(onOpenPanelChange).toHaveBeenCalledWith('user')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('moves focus to the panel when the controlling parent opens it after a click', async () => {
      const u = userEvent.setup()
      function Parent() {
        const [open, setOpen] = useState<string | null>(null)
        return <Homebar dataId="bar" user={user} panels={panels} openPanel={open} onOpenPanelChange={setOpen} />
      }
      render(<Parent />)
      await u.click(userButton())
      expect(screen.getByRole('dialog', { name: 'Account' })).toHaveFocus()
    })

    it('does not move focus when the parent opens a panel from code after turning a click down', async () => {
      const u = userEvent.setup()
      const { rerender } = render(barTree({ openPanel: null }))
      // The parent ignores the click's request, and the user carries on elsewhere.
      await u.click(userButton())
      await u.click(screen.getByRole('button', { name: 'Outside' }))
      // Later the app opens the panel itself, for example in an onboarding step.
      rerender(barTree({ openPanel: 'user' }))
      expect(screen.getByRole('dialog', { name: 'Account' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus()
    })

    it('opens nothing when openPanel names a panel that does not exist', () => {
      renderBar({ openPanel: 'missing' })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('uses translated labels', () => {
    renderBar({ onLogout: () => {}, defaultOpenPanel: 'user', labels: { products: 'Produk', account: 'Akaun', logOut: 'Log keluar' } })
    expect(screen.getByRole('navigation', { name: 'Produk' })).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Akaun' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log keluar' })).toBeInTheDocument()
  })
})
