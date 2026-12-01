import { HELP_NAV, LEGAL_NAV, MAIN_NAV, SHOP_NAV, isActivePath } from './nav'

describe('MAIN_NAV', () => {
  it('lists the three destinations in order', () => {
    expect(MAIN_NAV).toEqual([
      // Shop jumps to the two pieces on the home page; a product page still marks it as current.
      { label: 'Shop', href: '/#shop', activeOn: '/shop' },
      { label: 'OLYMPN Sport', href: '/#drop' },
      { label: 'Over 7ENO', href: '/about' },
    ])
  })
})

describe('footer lists', () => {
  it('lists the two hoodies and the archive under Shop', () => {
    expect(SHOP_NAV.map((item) => item.label)).toEqual(['Oversized hoodie', 'Relaxed hoodie', 'Archief'])
  })

  it('lists the help pages, with contact', () => {
    expect(HELP_NAV).toEqual([
      { label: 'Maattabel', href: '/size-guide' },
      { label: 'Veelgestelde vragen', href: '/faq' },
      { label: 'Retourneren', href: '/returns' },
      { label: 'Contact', href: '/contact' },
    ])
  })

  it('keeps the terms and the privacy statement both reachable', () => {
    expect(LEGAL_NAV).toEqual([
      { label: 'Algemene voorwaarden', href: '/terms' },
      { label: 'Privacy policy', href: '/privacy' },
    ])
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
