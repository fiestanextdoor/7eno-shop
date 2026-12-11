'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import AccountDrawer from '@/components/AccountDrawer/AccountDrawer'
import CartDrawer from '@/components/CartDrawer/CartDrawer'
import CheckoutHeader from '@/components/CheckoutHeader/CheckoutHeader'
import StoreHydration from '@/components/StoreHydration/StoreHydration'
import CookieBanner from '@/components/CookieBanner/CookieBanner'
import SiteHeader from '@/components/ui/SiteHeader/SiteHeader'
import MobileNav from '@/components/ui/MobileNav/MobileNav'
import SiteFooter from '@/components/ui/SiteFooter/SiteFooter'
import { ACCOUNT_OPEN_EVENT, type AccountMode } from '@/lib/members'
import { MAIN_NAV } from '@/lib/nav'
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
  // A page can open the panel too (AccountCta), on signing in or on registering.
  const [accountMode, setAccountMode] = useState<AccountMode>('login')
  useEffect(() => {
    const open = (event: Event) => {
      setAccountMode((event as CustomEvent<AccountMode>).detail === 'register' ? 'register' : 'login')
      setAccountOpenAt(window.location.pathname)
    }
    window.addEventListener(ACCOUNT_OPEN_EVENT, open)
    return () => window.removeEventListener(ACCOUNT_OPEN_EVENT, open)
  }, [])
  // The footer slides over the page's last screen: the stylesheet needs the page's height for that.
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const page = content.current
    if (!page || typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(() => page.style.setProperty('--content-h', `${page.offsetHeight}px`))
    watch.observe(page)
    return () => watch.disconnect()
  }, [pathname])
  const mounted = useMounted()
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
      <div className={styles.chrome}>
        <SiteHeader
          nav={MAIN_NAV}
          cartCount={cartCount}
          currentPath={pathname}
          menuOpen={menuOpen}
          onMenuOpen={() => setMenuOpenAt(pathname)}
          onCartOpen={openCart}
          onAccountOpen={() => { setAccountMode('login'); setAccountOpenAt(pathname) }}
          accountOpen={accountOpenAt !== null}
        />
      </div>
      <MobileNav nav={MAIN_NAV} open={menuOpen} onClose={() => setMenuOpenAt(null)} onAccountOpen={() => { setAccountMode('login'); setAccountOpenAt(pathname) }} currentPath={pathname} />
      <CartDrawer />
      <AccountDrawer open={accountOpenAt !== null} onClose={() => setAccountOpenAt(null)} startOn={accountMode} />
      <div className={styles.page}>
        <div id="main" ref={content} className={styles.content}>
          {children}
        </div>
        {showFooter && <SiteFooter />}
      </div>
    </>
  )
}
