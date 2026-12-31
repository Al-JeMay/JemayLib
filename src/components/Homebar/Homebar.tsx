import { useEffect, useId, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { cx } from 'class-variance-authority'
import { LogOutIcon } from './Homebar.icons'
import type { HomebarLinkProps, HomebarPanel, HomebarProps, HomebarUser } from './Homebar.types'
import { DEFAULT_HOMEBAR_LABELS, getInitials } from './Homebar.utils'
import {
  homebarAvatarVariants,
  homebarBottomVariants,
  homebarDetailVariants,
  homebarDividerVariants,
  homebarHeadingVariants,
  homebarHiddenLabelVariants,
  homebarIconSlotVariants,
  homebarItemVariants,
  homebarListVariants,
  homebarLogoutVariants,
  homebarNameVariants,
  homebarNavVariants,
  homebarPanelBodyVariants,
  homebarPanelVariants,
  homebarPhotoVariants,
  homebarRailVariants,
  homebarSlotVariants,
  homebarTabCornerVariants,
  homebarTabVariants,
  homebarUserVariants,
  homebarVariants,
} from './Homebar.variants'

/** The id of the user panel. A panel passed in with this id is ignored. */
const USER_PANEL = 'user'

function defaultRenderLink({ children, ...props }: HomebarLinkProps) {
  return <a {...props}>{children}</a>
}

/** The item's icon, or the first letter of its label when it has none. */
function ItemIcon({ label, icon }: { label: string; icon?: ReactNode }) {
  return (
    <span aria-hidden="true" className={homebarIconSlotVariants()}>
      {icon ?? label.charAt(0).toUpperCase()}
    </span>
  )
}

/**
 * On a server-rendered page the photo can fail before React listens for its error event, so look at it once it is
 * attached. A finished image with no natural size is broken, or a working SVG that has none; `decode()` tells them
 * apart.
 */
function checkFinishedPhoto(img: HTMLImageElement | null, onPhotoError: () => void) {
  if (!img?.complete || img.naturalWidth !== 0) return
  if (typeof img.decode === 'function') img.decode().catch(onPhotoError)
  else onPhotoError()
}

/** The user's photo, or their initials when there is no photo or it failed to load. Screen readers skip it. */
function Avatar({ user, photo, onPhotoError }: { user: HomebarUser; photo: boolean; onPhotoError: () => void }) {
  if (photo) {
    return (
      <img
        ref={(img) => checkFinishedPhoto(img, onPhotoError)}
        src={user.avatarUrl}
        alt=""
        className={homebarPhotoVariants()}
        onError={onPhotoError}
      />
    )
  }
  return <span aria-hidden="true">{getInitials(user.name)}</span>
}

/** The pill behind the active bottom button, with its two concave corners. */
function Tab() {
  return (
    <span aria-hidden="true" className={homebarTabVariants()}>
      <span className={homebarTabCornerVariants({ side: 'top' })} />
      <span className={homebarTabCornerVariants({ side: 'bottom' })} />
    </span>
  )
}

/**
 * A narrow bar on the far left of the page that switches between products. At the bottom it holds the user's avatar,
 * which opens a user panel, and any extra buttons, such as Help, each opening a panel of its own.
 */
export function Homebar({
  dataId,
  home,
  products = [],
  user,
  onLogout,
  panels = [],
  openPanel: openPanelProp,
  defaultOpenPanel = null,
  onOpenPanelChange,
  renderLink = defaultRenderLink,
  labels: labelsProp,
  className,
  onPointerDownCapture,
  ...rest
}: HomebarProps) {
  const labels = { ...DEFAULT_HOMEBAR_LABELS, ...labelsProp }
  const panelDomId = `${useId()}-panel`
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDialogElement>(null)
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>())

  const extraPanels = panels.filter((panel) => panel.id !== USER_PANEL)

  // The open panel: the parent's when `openPanel` is passed (null included), otherwise the Homebar's own.
  // An id that names no panel opens nothing.
  const [ownOpen, setOwnOpen] = useState(defaultOpenPanel)
  const requested = openPanelProp !== undefined ? openPanelProp : ownOpen
  const openId = requested === USER_PANEL || extraPanels.some((panel) => panel.id === requested) ? requested : null
  const setOpen = (next: string | null) => {
    if (openPanelProp === undefined) setOwnOpen(next)
    if (next !== openId) onOpenPanelChange?.(next)
  }
  const setOpenRef = useRef(setOpen)
  useEffect(() => {
    setOpenRef.current = setOpen
  })

  // A panel opened by a click takes focus once it shows, which in controlled mode is when the parent opens it.
  const focusRequestRef = useRef<string | null>(null)
  useEffect(() => {
    if (openId !== null && focusRequestRef.current === openId) panelRef.current?.focus()
    focusRequestRef.current = null
  }, [openId])

  // A click's request lasts only until the user's next press or key. A parent that turned the click down and opens
  // the panel later from code, say in an onboarding step, then does not pull focus from wherever the user has gone.
  // Capture runs before React's own handlers, so the press or key that makes a new request does not clear it.
  useEffect(() => {
    const forgetFocusRequest = () => {
      focusRequestRef.current = null
    }
    document.addEventListener('pointerdown', forgetFocusRequest, true)
    document.addEventListener('keydown', forgetFocusRequest, true)
    return () => {
      document.removeEventListener('pointerdown', forgetFocusRequest, true)
      document.removeEventListener('keydown', forgetFocusRequest, true)
    }
  }, [])

  // The last press React saw inside the Homebar. React events follow portals, so this includes a press on something
  // the panel content draws elsewhere on the page, such as a select's list, which the DOM would call outside.
  const insidePressRef = useRef<Event | null>(null)

  // While a panel is open, a press outside the Homebar or the Escape key closes it. Escape also moves focus from
  // inside the Homebar back to the panel's button, so keyboard users are not left on something that has gone.
  useEffect(() => {
    if (openId === null) return
    const handlePointerDown = (event: PointerEvent) => {
      if (event === insidePressRef.current) return
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpenRef.current(null)
    }
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const focusWasInside = rootRef.current?.contains(document.activeElement) === true
      setOpenRef.current(null)
      if (focusWasInside) buttonRefs.current.get(openId)?.focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openId])

  // The avatar photo that failed to load, so both avatars show the initials instead and a new photo is tried again.
  const [failedPhoto, setFailedPhoto] = useState<string>()
  const photo = user.avatarUrl !== undefined && user.avatarUrl !== failedPhoto
  const handlePhotoError = () => setFailedPhoto(user.avatarUrl)

  const link = (
    href: string,
    itemDataId: string,
    label: string,
    content: ReactNode,
    current: boolean,
    onClick?: (event: MouseEvent<HTMLElement>) => void
  ) =>
    renderLink({
      href,
      className: homebarItemVariants({ selected: current }),
      children: content,
      'data-id': itemDataId,
      'aria-current': current ? 'page' : undefined,
      'aria-label': label,
      title: label,
      onClick: (event) => {
        onClick?.(event)
        setOpen(null)
      },
    })

  const renderProduct = (product: (typeof products)[number]) => {
    const itemDataId = `${dataId}-product-${product.id}`
    const current = Boolean(product.current)
    const icon = <ItemIcon label={product.label} icon={product.icon} />
    if (product.href !== undefined) return link(product.href, itemDataId, product.label, icon, current, product.onClick)
    if (product.onClick) {
      const { onClick } = product
      return (
        <button
          type="button"
          data-id={itemDataId}
          aria-current={current ? 'page' : undefined}
          aria-label={product.label}
          title={product.label}
          className={homebarItemVariants({ selected: current })}
          onClick={(event) => {
            onClick(event)
            setOpen(null)
          }}
        >
          {icon}
        </button>
      )
    }
    return (
      <span
        data-id={itemDataId}
        aria-current={current ? 'page' : undefined}
        title={product.label}
        className={homebarItemVariants({ selected: current, interactive: false })}
      >
        {icon}
        <span className={homebarHiddenLabelVariants()}>{product.label}</span>
      </span>
    )
  }

  const toggle = (id: string) => {
    const next = openId === id ? null : id
    focusRequestRef.current = next
    setOpen(next)
  }

  // `named`: the button is named by `label` through aria-label. The avatar button is named by hidden text instead, so
  // the initials on it read as a picture of the user, not as a visible label that differs from its name.
  const bottomButton = (id: string, label: string, content: ReactNode, named = true) => {
    const open = openId === id
    return (
      <div key={id} className={homebarSlotVariants()}>
        {open && <Tab />}
        <button
          ref={(node) => {
            if (node) buttonRefs.current.set(id, node)
            else buttonRefs.current.delete(id)
          }}
          type="button"
          data-id={`${dataId}-button-${id}`}
          aria-label={named ? label : undefined}
          title={label}
          aria-expanded={open}
          aria-controls={open ? panelDomId : undefined}
          className={homebarItemVariants({ selected: open })}
          onClick={() => toggle(id)}
        >
          {content}
        </button>
      </div>
    )
  }

  const openExtraPanel: HomebarPanel | undefined = extraPanels.find((panel) => panel.id === openId)

  return (
    <div
      {...rest}
      ref={rootRef}
      data-id={dataId}
      className={cx(homebarVariants({ open: openId !== null }), className)}
      onPointerDownCapture={(event) => {
        insidePressRef.current = event.nativeEvent
        onPointerDownCapture?.(event)
      }}
    >
      <div className={homebarRailVariants()}>
        <nav aria-label={labels.products} className={homebarNavVariants()}>
          {home && (
            <>
              {link(home.href, `${dataId}-home`, home.label, <ItemIcon label={home.label} icon={home.icon} />, false)}
              {products.length > 0 && <span aria-hidden="true" className={homebarDividerVariants()} />}
            </>
          )}
          {products.length > 0 && (
            <ul className={homebarListVariants()}>
              {products.map((product) => (
                <li key={product.id}>{renderProduct(product)}</li>
              ))}
            </ul>
          )}
        </nav>

        <div className={homebarBottomVariants()}>
          {extraPanels.map((panel) => bottomButton(panel.id, panel.label, <ItemIcon label={panel.label} icon={panel.icon} />))}
          {bottomButton(
            USER_PANEL,
            user.name,
            <>
              <Avatar user={user} photo={photo} onPhotoError={handlePhotoError} />
              <span className={homebarHiddenLabelVariants()}>{user.name}</span>
            </>,
            false
          )}
        </div>
      </div>

      {openId !== null && (
        <dialog
          ref={panelRef}
          id={panelDomId}
          open
          tabIndex={-1}
          data-id={`${dataId}-panel-${openId}`}
          aria-label={openExtraPanel ? openExtraPanel.label : labels.account}
          className={homebarPanelVariants()}
        >
          <div className={homebarPanelBodyVariants()}>
            {openExtraPanel ? (
              <>
                <h2 className={homebarHeadingVariants()}>{openExtraPanel.label}</h2>
                <div>{openExtraPanel.content}</div>
              </>
            ) : (
              <div className={homebarUserVariants()}>
                <span className={homebarAvatarVariants()}>
                  <Avatar user={user} photo={photo} onPhotoError={handlePhotoError} />
                </span>
                <div>
                  <p className={homebarNameVariants()}>{user.name}</p>
                  {user.detail && <p className={homebarDetailVariants()}>{user.detail}</p>}
                </div>
                {onLogout && (
                  <button type="button" data-id={`${dataId}-logout`} className={homebarLogoutVariants()} onClick={onLogout}>
                    <LogOutIcon />
                    {labels.logOut}
                  </button>
                )}
              </div>
            )}
          </div>
        </dialog>
      )}
    </div>
  )
}
