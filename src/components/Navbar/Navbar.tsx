import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { cx } from 'class-variance-authority'
import { ChevronDownIcon, PanelToggleIcon, SearchIcon } from './Navbar.icons'
import type { NavbarItem, NavbarLinkProps, NavbarProps } from './Navbar.types'
import { DEFAULT_NAVBAR_LABELS, collectGroupIds, filterNavbarItems, findActiveGroupIds, holdsActive } from './Navbar.utils'
import {
  navbarChevronVariants,
  navbarEmptyVariants,
  navbarFooterVariants,
  navbarIconButtonVariants,
  navbarIconSlotVariants,
  navbarInitialVariants,
  navbarItemVariants,
  navbarLabelVariants,
  navbarListVariants,
  navbarPanelVariants,
  navbarScrollVariants,
  navbarSearchInputVariants,
  navbarSearchVariants,
  navbarVariants,
} from './Navbar.variants'

function defaultRenderLink({ children, ...props }: NavbarLinkProps) {
  return <a {...props}>{children}</a>
}

/** The entry's icon, or the first letter of its label when it has none. */
function EntryIcon({ item }: { item: NavbarItem }) {
  if (item.icon) {
    return (
      <span aria-hidden="true" className={navbarIconSlotVariants()}>
        {item.icon}
      </span>
    )
  }
  return (
    <span aria-hidden="true" className={navbarInitialVariants()}>
      {item.label.charAt(0).toUpperCase()}
    </span>
  )
}

const toggled = (set: Set<string>, id: string) => {
  const next = new Set(set)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

/**
 * A side navigation bar. Collapsed, it shows one icon per top-level entry; expanded, it shows the labels and lets
 * groups open to show the links inside them.
 */
export function Navbar({
  dataId,
  items,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  overlay = false,
  searchable = false,
  onSearch,
  onNavigate,
  renderLink = defaultRenderLink,
  labels: labelsProp,
  className,
  ...rest
}: NavbarProps) {
  const labels = { ...DEFAULT_NAVBAR_LABELS, ...labelsProp }
  const rootRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  // Expanded state: the parent's when `expanded` is passed, otherwise the Navbar's own.
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded)
  const expanded = expandedProp ?? ownExpanded
  const setExpanded = (next: boolean) => {
    if (next === expanded) return
    if (expandedProp === undefined) setOwnExpanded(next)
    onExpandedChange?.(next)
  }
  const setExpandedRef = useRef(setExpanded)
  useEffect(() => {
    setExpandedRef.current = setExpanded
  })

  // Open groups. The groups around the active entry start open, and open again whenever the active entry changes.
  const activeGroupIds = findActiveGroupIds(items)
  const activeKey = activeGroupIds.join('\n')
  const [openIds, setOpenIds] = useState(() => new Set(activeGroupIds))
  const [seenActiveKey, setSeenActiveKey] = useState(activeKey)
  if (activeKey !== seenActiveKey) {
    setSeenActiveKey(activeKey)
    setOpenIds((previous) => new Set([...previous, ...activeGroupIds]))
  }

  // Search. While there is a search, every group with a match is open unless the user closes it.
  const [term, setTerm] = useState('')
  const [closedWhileSearching, setClosedWhileSearching] = useState(() => new Set<string>())
  // Set by the collapsed search button, so the search box takes focus once the Navbar has expanded.
  const focusSearchRef = useRef(false)
  const searching = searchable && term.trim() !== ''
  const visibleItems = searching ? filterNavbarItems(items, term) : items
  const searchGroupIds = searching ? new Set(collectGroupIds(visibleItems)) : null
  const isOpen = (id: string) => (searchGroupIds ? searchGroupIds.has(id) && !closedWhileSearching.has(id) : openIds.has(id))
  const toggleGroup = (id: string) => {
    if (searching) setClosedWhileSearching((previous) => toggled(previous, id))
    else setOpenIds((previous) => toggled(previous, id))
  }

  useEffect(() => {
    if (expanded && focusSearchRef.current) {
      focusSearchRef.current = false
      searchRef.current?.focus()
    }
  }, [expanded])

  // In overlay mode, a press outside the Navbar or the Escape key closes it. Escape also moves focus from inside
  // the Navbar to the toggle button, so keyboard users are not left on an entry that has disappeared.
  useEffect(() => {
    if (!overlay || !expanded) return
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setExpandedRef.current(false)
    }
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const focusWasInside = rootRef.current?.contains(document.activeElement) === true
      setExpandedRef.current(false)
      if (focusWasInside) toggleRef.current?.focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [overlay, expanded])

  const handleLinkClick = (item: NavbarItem) => (event: MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.(item, event)
    if (overlay) setExpanded(false)
  }

  const link = (item: NavbarItem & { href: string }, className: string, children: ReactNode, collapsed: boolean) =>
    renderLink({
      href: item.href,
      className,
      children,
      'data-id': `${dataId}-item-${item.id}`,
      'aria-current': item.active ? 'page' : undefined,
      'aria-label': collapsed ? item.label : undefined,
      title: collapsed ? item.label : undefined,
      onClick: handleLinkClick(item),
    })

  // One entry of the collapsed bar: just the icon, with the label as its name and tooltip.
  const renderCollapsedEntry = (item: NavbarItem) => {
    if (item.href !== undefined) {
      return link(
        { ...item, href: item.href },
        navbarItemVariants({ collapsed: true, active: Boolean(item.active) }),
        <EntryIcon item={item} />,
        true
      )
    }
    const active = holdsActive(item)
    return (
      <button
        type="button"
        data-id={`${dataId}-item-${item.id}`}
        data-active={active ? 'true' : undefined}
        aria-label={item.label}
        title={item.label}
        className={navbarItemVariants({ collapsed: true, active })}
        onClick={() => {
          setOpenIds((previous) => new Set(previous).add(item.id))
          setExpanded(true)
        }}
      >
        <EntryIcon item={item} />
      </button>
    )
  }

  // One entry of the expanded menu, with its open group below it.
  const renderEntry = (item: NavbarItem, level: 'top' | 'nested') => {
    const icon = level === 'top' ? <EntryIcon item={item} /> : null
    const label = <span className={navbarLabelVariants()}>{item.label}</span>
    if (item.href !== undefined) {
      const content = (
        <>
          {icon}
          {label}
        </>
      )
      return link({ ...item, href: item.href }, navbarItemVariants({ level, active: Boolean(item.active) }), content, false)
    }
    const open = isOpen(item.id)
    const children = item.items ?? []
    return (
      <>
        <button
          type="button"
          data-id={`${dataId}-item-${item.id}`}
          aria-expanded={open}
          className={navbarItemVariants({ level })}
          onClick={() => toggleGroup(item.id)}
        >
          {icon}
          {label}
          <ChevronDownIcon className={navbarChevronVariants({ open })} />
        </button>
        {open && children.length > 0 && renderList(children, `${dataId}-items-${item.id}`, 'nested')}
      </>
    )
  }

  const renderList = (list: NavbarItem[], listDataId: string, level: 'top' | 'nested'): ReactNode => (
    <ul data-id={listDataId} className={navbarListVariants({ nested: level === 'nested' })}>
      {list.map((item) => (
        <li key={item.id}>{renderEntry(item, level)}</li>
      ))}
    </ul>
  )

  return (
    <nav {...rest} ref={rootRef} data-id={dataId} aria-label={labels.navigation} className={cx(navbarVariants({ overlay }), className)}>
      <div className={navbarPanelVariants({ expanded, overlay })}>
        {searchable && (
          <div className={navbarSearchVariants()}>
            {expanded ? (
              <input
                ref={searchRef}
                type="search"
                data-id={`${dataId}-search`}
                aria-label={labels.search}
                placeholder={labels.search}
                value={term}
                className={navbarSearchInputVariants()}
                onChange={(event) => {
                  setTerm(event.target.value)
                  setClosedWhileSearching(new Set())
                  onSearch?.(event.target.value)
                }}
              />
            ) : (
              <button
                type="button"
                data-id={`${dataId}-search-button`}
                aria-label={labels.search}
                title={labels.search}
                className={navbarIconButtonVariants()}
                onClick={() => {
                  focusSearchRef.current = true
                  setExpanded(true)
                }}
              >
                <SearchIcon />
              </button>
            )}
          </div>
        )}

        <div className={navbarScrollVariants()}>
          {!expanded ? (
            <ul data-id={`${dataId}-items`} className={navbarListVariants()}>
              {items.map((item) => (
                <li key={item.id}>{renderCollapsedEntry(item)}</li>
              ))}
            </ul>
          ) : visibleItems.length > 0 ? (
            renderList(visibleItems, `${dataId}-items`, 'top')
          ) : (
            <p className={navbarEmptyVariants()}>{labels.noResults}</p>
          )}
        </div>

        <div className={navbarFooterVariants({ expanded })}>
          <button
            ref={toggleRef}
            type="button"
            data-id={`${dataId}-toggle`}
            aria-label={expanded ? labels.collapse : labels.expand}
            title={expanded ? labels.collapse : labels.expand}
            className={navbarIconButtonVariants()}
            onClick={() => setExpanded(!expanded)}
          >
            <PanelToggleIcon expanded={expanded} />
          </button>
        </div>
      </div>
    </nav>
  )
}
