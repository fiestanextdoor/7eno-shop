import { ANNOUNCEMENTS, HELP_NAV, LEGAL_NAV, MAIN_NAV, isActivePath } from './nav'

describe('MAIN_NAV', () => {
  it('lists the three destinations in order', () => {
    expect(MAIN_NAV).toEqual([
      { label: 'Shop', href: '/shop' },
      { label: 'Over ons', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ])
  })
})

describe('HELP_NAV and LEGAL_NAV', () => {
  it('lists the help pages without the archive', () => {
    expect(HELP_NAV).toEqual([
      { label: 'Maattabel', href: '/size-guide' },
      { label: 'Veelgestelde vragen', href: '/faq' },
      { label: 'Retourneren', href: '/returns' },
    ])
  })

  it('keeps the terms and the privacy statement both reachable', () => {
    expect(LEGAL_NAV).toEqual([
      { label: 'Voorwaarden', href: '/terms' },
      { label: 'privacy', href: '/privacy' },
    ])
  })
})

describe('ANNOUNCEMENTS', () => {
  it('names the free-shipping threshold from the shipping rules', () => {
    expect(ANNOUNCEMENTS[0]).toBe('Gratis verzending vanaf €75')
  })
})

describe('isActivePath', () => {
  it.each([
    ['/shop', '/shop', true],
    ['/shop', '/shop/olympian-tee-sand-unisex', true],
    ['/shop', '/shopping', false],
    ['/collections/olympian', '/collections/olympian', true],
    ['/collections/olympian', '/collections/olympn-sport', false],
    ['/', '/', true],
    ['/', '/shop', false],
  ])('%s is active on %s: %s', (href, path, expected) => {
    expect(isActivePath(href, path)).toBe(expected)
  })
})
