import { FREE_SHIPPING_THRESHOLD } from '@/lib/shipping'

export interface NavItem {
  label: string
  href: string
  /** mailto or another site: rendered as a plain anchor, not a route link. */
  external?: boolean
}

/** Header and mobile menu. Short on purpose: the shop holds two pieces, so no mega menu. */
export const MAIN_NAV: NavItem[] = [
  { label: 'Shop', href: '/shop' },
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

/** Announcement bar USPs. Facts only: the threshold comes from lib/shipping. */
export const ANNOUNCEMENTS: string[] = [
  `Gratis verzending vanaf €${FREE_SHIPPING_THRESHOLD}`,
  '14 dagen retourneren',
]

/** True when `path` is `href` itself or a page below it. */
export function isActivePath(href: string, path: string): boolean {
  if (href === '/') return path === '/'
  return path === href || path.startsWith(`${href}/`)
}
