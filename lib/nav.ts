export interface NavItem {
  label: string
  href: string
  /** mailto or another site: rendered as a plain anchor, not a route link. */
  external?: boolean
  /** The path that marks this item as current, when its href is an anchor on another page. */
  activeOn?: string
}

/**
 * Header and mobile menu. Short on purpose: the shop holds two pieces, so no
 * mega menu, and "Shop" jumps to those pieces on the home page.
 */
export const MAIN_NAV: NavItem[] = [
  { label: 'Shop', href: '/#shop', activeOn: '/shop' },
  { label: 'OLYMPN Sport', href: '/#drop' },
  { label: 'Over 7ENO', href: '/about' },
]

/** The two buttons of the home page's hero; on a wide screen they stand in the header there. */
export const HERO_NAV: NavItem[] = [
  { label: 'Shop de drop', href: '/#shop' },
  { label: 'Het verhaal', href: '/#drop' },
]

/** Footer, "Shop": both hoodies are chosen in the same part of the home page. */
export const SHOP_NAV: NavItem[] = [
  { label: 'Oversized hoodie', href: '/#shop' },
  { label: 'Relaxed hoodie', href: '/#shop' },
  { label: 'Archief', href: '/archive' },
]

export const HELP_NAV: NavItem[] = [
  { label: 'Maattabel', href: '/size-guide' },
  { label: 'Veelgestelde vragen', href: '/faq' },
  { label: 'Retourneren', href: '/returns' },
  { label: 'Contact', href: '/contact' },
]

/** Shown on one line in the footer, with a dot between them. */
export const LEGAL_NAV: NavItem[] = [
  { label: 'Algemene voorwaarden', href: '/terms' },
  { label: 'Privacy policy', href: '/privacy' },
]

/**
 * On the home page a menu item such as "/#shop" travels to that part of the
 * page (smoothly, by the page's scroll-behavior) instead of jumping there.
 */
export function scrollToPart(event: { preventDefault(): void }, href: string, path: string): void {
  if (path !== '/' || !href.startsWith('/#')) return
  const target = document.getElementById(href.slice(2))
  if (!target) return
  event.preventDefault()
  target.scrollIntoView()
  window.history.replaceState(null, '', href.slice(1))
}

/** True when `path` is `href` itself or a page below it. */
export function isActivePath(href: string, path: string): boolean {
  if (href === '/') return path === '/'
  return path === href || path.startsWith(`${href}/`)
}
