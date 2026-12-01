'use client'

import Link from 'next/link'
import AccountButton from '@/components/AccountButton/AccountButton'
import { LogoWordmark } from '@/components/Logo/Logo'
import { buttonClasses } from '@/components/ui/Button/Button'
import { HERO_NAV, isActivePath, scrollToPart, type NavItem } from '@/lib/nav'
import styles from './SiteHeader.module.css'

export interface SiteHeaderProps {
  nav: NavItem[]
  cartCount: number
  currentPath: string
  menuOpen: boolean
  onMenuOpen(): void
  onCartOpen(): void
  onAccountOpen(): void
  /** Whether the account panel is open, for the button's aria-expanded. */
  accountOpen?: boolean
}

export default function SiteHeader({ nav, cartCount, currentPath, menuOpen, onMenuOpen, onCartOpen, onAccountOpen, accountOpen = false }: SiteHeaderProps) {
  const cartLabel = cartCount > 0 ? `Open winkelwagen, ${cartCount} ${cartCount === 1 ? 'artikel' : 'artikelen'}` : 'Open winkelwagen'

  return (
    <header className={styles.header} lang="nl">
      <div className={styles.inner}>
        <button
          type="button"
          className={styles.iconButton + ' ' + styles.menuButton}
          onClick={onMenuOpen}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label="Open menu"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>

        <Link href="/" className={styles.logo} aria-label="7ENO home">
          <LogoWordmark variant="varsity" height={38} priority />
        </Link>

        <nav className={styles.nav} aria-label="Hoofdmenu">
          <ul className={styles.navList}>
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.navLink}
                  onClick={(event) => scrollToPart(event, item.href, currentPath)}
                  aria-current={isActivePath(item.activeOn ?? item.href, currentPath) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* On the home page's hero the menu makes way for the hero's two buttons (shown by CSS, wide screens only). */}
        <div className={styles.heroLinks} data-tone="dark">
          {HERO_NAV.map((item, i) => (
            <Link key={item.href} href={item.href} className={buttonClasses(i === 0 ? 'primary' : 'ghost', 'md')} onClick={(event) => scrollToPart(event, item.href, currentPath)}>
              {item.label}
            </Link>
          ))}
        </div>

        <div className={styles.actions}>
          <AccountButton onOpen={onAccountOpen} expanded={accountOpen} />
          <button type="button" className={`${styles.iconButton} ${styles.cart}`} onClick={onCartOpen} aria-label={cartLabel}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
            </svg>
            {cartCount > 0 && (
              <span className={styles.cartCount} aria-hidden="true">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
