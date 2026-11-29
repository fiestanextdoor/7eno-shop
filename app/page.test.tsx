import { fireEvent, render, screen, within } from '@testing-library/react'
import type { ShopProduct } from '@/lib/catalog'
import { DROPS } from '@/lib/drops'
import { ACCOUNT_OPEN_EVENT, MEMBERS_NAME } from '@/lib/members'
import { MAIN_NAV } from '@/lib/nav'
import type { TileProduct } from '@/lib/tiles'
import HomePage from './page'

const mockGetShopProducts = jest.fn()
const mockIsPreviewSession = jest.fn()

jest.mock('../lib/catalog', () => ({ getShopProducts: (...args: unknown[]) => mockGetShopProducts(...args) }))
jest.mock('../lib/preview-session', () => ({ isPreviewSession: () => mockIsPreviewSession() }))
jest.mock('../lib/tiles', () => ({
  toTiles: async (products: { slug: string; name: string }[]): Promise<TileProduct[]> =>
    products.map((p) => ({
      slug: p.slug, href: `/shop/${p.slug}`, name: p.name, image: null, imageAlt: p.name,
      price: '€89,95', badges: [], note: null, dropId: 'olympn-sport', category: 'hoodies', priceCents: 8995,
    })),
}))

const sport = DROPS.find((drop) => drop.id === 'olympn-sport')!
const LIVE = Date.parse('2026-11-02T10:00:00Z')

function product(slug: string, name: string): ShopProduct {
  return {
    provider: 'printful', id: slug, name, slug, thumbnailUrl: null, variants: [], colors: [], currency: 'EUR',
    drop: sport, status: 'live', purchasable: true, soldOut: false,
  }
}

beforeEach(() => {
  jest.spyOn(Date, 'now').mockReturnValue(LIVE)
  mockIsPreviewSession.mockReset().mockResolvedValue(false)
  mockGetShopProducts.mockReset().mockResolvedValue([])
})

afterEach(() => jest.restoreAllMocks())

describe('home', () => {
  it('opens with a full-bleed hero whose button jumps to the shop on this page', async () => {
    const { container } = render(await HomePage())
    expect(screen.getByRole('heading', { level: 1, name: 'OLYMPN Sport' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bekijk de hoodies' })).toHaveAttribute('href', '#shop')
    // The header lies over this hero and turns crimson once it is past (HeroWatch).
    expect(container.querySelector('[data-overlay-hero]')).not.toBeNull()
    expect(container.querySelectorAll('[data-overlay-hero] video')).toHaveLength(2)
  })

  it('has no pause button and no slogan in the hero', async () => {
    const { container } = render(await HomePage())
    const hero = container.querySelector<HTMLElement>('[data-overlay-hero]')!
    expect(within(hero).queryAllByRole('button')).toHaveLength(0)
    expect(hero.querySelectorAll('p')).toHaveLength(0)
  })

  it('is the shop: the menu item lands on the section with the two pieces', async () => {
    const { container } = render(await HomePage())
    expect(MAIN_NAV[0]).toMatchObject({ label: 'Shop', href: '/#shop' })
    const shop = container.querySelector<HTMLElement>('#shop')!
    expect(within(shop).getByRole('heading', { level: 2, name: 'Shop' })).toBeInTheDocument()
    for (const name of ['Oversized hoodie', 'Relaxed hoodie']) {
      expect(within(shop).getByRole('heading', { level: 3, name })).toBeInTheDocument()
      expect(within(within(shop).getByRole('list', { name: `Kleuren van de ${name.toLowerCase()}` })).getAllByRole('button')).toHaveLength(4)
    }
  })

  it('previews a colour on pointing and chooses it on a click', async () => {
    render(await HomePage())
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Pistachio' })).toBeInTheDocument()
    const colours = screen.getByRole('list', { name: 'Kleuren van de oversized hoodie' })
    fireEvent.mouseEnter(within(colours).getByRole('button', { name: 'Rose Red' }))
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Rose Red' })).toBeInTheDocument()
    expect(within(colours).getByRole('button', { name: 'Rose Red' })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.mouseLeave(within(colours).getByRole('button', { name: 'Rose Red' }))
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Pistachio' })).toBeInTheDocument()
    fireEvent.click(within(colours).getByRole('button', { name: 'Mocha' }))
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Mocha' })).toBeInTheDocument()
    expect(within(colours).getByRole('button', { name: 'Mocha' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('says the pieces are coming and offers the alert while none is in the shop', async () => {
    render(await HomePage())
    expect(screen.getByText('Binnenkort te koop')).toBeInTheDocument()
    expect(screen.getByLabelText('Mail mij als de drop opent')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Bekijk en bestel' })).toBeNull()
  })

  it('links each colour to its own product, with its price, once it is in the shop', async () => {
    mockGetShopProducts.mockResolvedValue([
      product('olympn-sport-oversized-hoodie-pistachio', 'OLYMPN Sport Oversized Hoodie Pistachio'),
      product('olympn-sport-oversized-hoodie-mocha', 'OLYMPN Sport Oversized Hoodie Mocha'),
    ])
    render(await HomePage())
    expect(screen.queryByText('Binnenkort te koop')).toBeNull()
    expect(screen.getByRole('link', { name: 'Bekijk en bestel' })).toHaveAttribute('href', '/shop/olympn-sport-oversized-hoodie-pistachio')
    expect(screen.getByText('€89,95')).toBeInTheDocument()
    fireEvent.click(within(screen.getByRole('list', { name: 'Kleuren van de oversized hoodie' })).getByRole('button', { name: 'Mocha' }))
    expect(screen.getByRole('link', { name: 'Bekijk en bestel' })).toHaveAttribute('href', '/shop/olympn-sport-oversized-hoodie-mocha')
  })

  it('promotes the account under its own name and opens the panel on registering', async () => {
    render(await HomePage())
    const members = screen.getByRole('region', { name: MEMBERS_NAME })
    expect(members).toHaveTextContent(`${MEMBERS_NAME} spreek je uit als zone. Het is je account bij 7ENO, daarmee volg je je bestellingen.`)
    const opened = jest.fn()
    window.addEventListener(ACCOUNT_OPEN_EVENT, (event) => opened((event as CustomEvent).detail))
    fireEvent.click(within(members).getByRole('button', { name: 'Account aanmaken' }))
    expect(opened).toHaveBeenCalledWith('register')
  })

  it('introduces the brand with two facts and the way to the about page', async () => {
    render(await HomePage())
    const about = screen.getByRole('region', { name: 'Over 7ENO' })
    expect(about).toHaveTextContent('7ENO spreek je uit als Zeno. Het is het kledinglabel van Abra Entertainment uit Eindhoven.')
    expect(within(about).getByRole('link', { name: 'Over ons' })).toHaveAttribute('href', '/about')
  })

  it('keeps rendering when the shop cannot be reached', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined)
    mockGetShopProducts.mockRejectedValue(new Error('offline'))
    render(await HomePage())
    expect(screen.getByRole('heading', { level: 3, name: 'Relaxed hoodie' })).toBeInTheDocument()
  })
})
