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
  { label: 'Over ons', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export const HELP_NAV: NavItem[] = [
  { label: 'Maattabel', href: '/size-guide' },
  { label: 'Veelgestelde vragen', href: '/faq' },
  { label: 'Retourneren', href: '/returns' },
]

/** Shown as one line, "Voorwaarden & privacy": two links, so the privacy statement stays reachable. */
export const LEGAL_NAV: NavItem[] = [
  { label: 'Voorwaarden', href: '/terms' },
  { label: 'privacy', href: '/privacy' },
]

/** True when `path` is `href` itself or a page below it. */
export function isActivePath(href: string, path: string): boolean {
  if (href === '/') return path === '/'
  return path === href || path.startsWith(`${href}/`)
}
