'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import AccountDrawer from '@/components/AccountDrawer/AccountDrawer'
import CartDrawer from '@/components/CartDrawer/CartDrawer'
import CheckoutHeader from '@/components/CheckoutHeader/CheckoutHeader'
import StoreHydration from '@/components/StoreHydration/StoreHydration'
import CookieBanner from '@/components/CookieBanner/CookieBanner'
import AnnouncementBar from '@/components/ui/AnnouncementBar/AnnouncementBar'
import SiteHeader from '@/components/ui/SiteHeader/SiteHeader'
import MobileNav from '@/components/ui/MobileNav/MobileNav'
import SiteFooter from '@/components/ui/SiteFooter/SiteFooter'
import { ANNOUNCEMENTS, MAIN_NAV } from '@/lib/nav'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { useCartStore } from '@/store/cart'
import styles from './AppShell.module.css'

const HIDE_FOOTER = ['/account/login', '/account/register']

const noSubscribe = () => () => {}

/**
 * False on the server and during hydration, true afterwards. The cart store is
 * persisted in localStorage, so its count is only shown once mounted; this
 * keeps the server HTML and the first client render identical.
 */
function useMounted(): boolean {
  return useSyncExternalStore(noSubscribe, () => true, () => false)
}

/** Scrolled this far, the announcement bar slides away above the header. */
export const ANNOUNCE_HIDE_AT = 48

/**
 * True once the page is scrolled past ANNOUNCE_HIDE_AT. The chrome is fixed,
 * so this is the only signal; the attribute it drives also moves the sticky
 * offsets (tokens.css, --l-sticky-top) so filter bars stay under the header.
 */
function useAnnounceHidden(): boolean {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const update = () => setHidden(window.scrollY > ANNOUNCE_HIDE_AT)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    document.documentElement.toggleAttribute('data-announce-hidden', hidden)
    return () => document.documentElement.removeAttribute('data-announce-hidden')
  }, [hidden])
  return hidden
}

/**
 * Route chrome around every page: which header, drawer and footer a route
 * gets. It provides no context; the cart lives in the Zustand store.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // The menu remembers the path it was opened on. Any route change (link,
  // back or forward) resets it during render, so returning to that path later
  // does not reopen it, and no effect is needed.
  const [menuOpenAt, setMenuOpenAt] = useState<string | null>(null)
  if (menuOpenAt !== null && menuOpenAt !== pathname) {
    setMenuOpenAt(null)
  }
  const menuOpen = menuOpenAt !== null
  // Same idea for the account panel: it closes itself on any route change.
  const [accountOpenAt, setAccountOpenAt] = useState<string | null>(null)
  if (accountOpenAt !== null && accountOpenAt !== pathname) {
    setAccountOpenAt(null)
  }
  const mounted = useMounted()
  const announceHidden = useAnnounceHidden()
  useScrollReveal(pathname)
  const storeCount = useCartStore((s) => s.itemCount())
  const cartCount = mounted ? storeCount : 0
  const openCart = useCartStore((s) => s.openCart)
  const showFooter = !HIDE_FOOTER.some((p) => pathname.startsWith(p))

  // Checkout is a sealed step: no nav, cart drawer or footer, only the centred
  // logo, so the customer stays in the flow until the order is placed.
  // StoreHydration stays so the cart the checkout reads is still loaded.
  if (pathname === '/checkout') {
    return (
      <>
        <StoreHydration />
        <CheckoutHeader />
        {children}
      </>
    )
  }

  return (
    <>
      <StoreHydration />
      <a href="#main" className={styles.skipLink}>Naar de inhoud</a>
      <CookieBanner />
      <div className={styles.chrome} data-announce-hidden={announceHidden ? 'true' : 'false'}>
        <AnnouncementBar messages={ANNOUNCEMENTS} />
        <SiteHeader
          nav={MAIN_NAV}
          cartCount={cartCount}
          currentPath={pathname}
          menuOpen={menuOpen}
          onMenuOpen={() => setMenuOpenAt(pathname)}
          onCartOpen={openCart}
          onAccountOpen={() => setAccountOpenAt(pathname)}
          accountOpen={accountOpenAt !== null}
        />
      </div>
      <MobileNav nav={MAIN_NAV} open={menuOpen} onClose={() => setMenuOpenAt(null)} onAccountOpen={() => setAccountOpenAt(pathname)} currentPath={pathname} />
      <CartDrawer />
      <AccountDrawer open={accountOpenAt !== null} onClose={() => setAccountOpenAt(null)} />
      <div className={styles.page}>
        <div id="main" className={styles.content}>
          {children}
        </div>
        {showFooter && <SiteFooter nav={MAIN_NAV} />}
      </div>
    </>
  )
}
