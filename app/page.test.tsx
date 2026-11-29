import { fireEvent, render, screen, within } from '@testing-library/react'
import type { ShopProduct } from '@/lib/catalog'
import { DROPS } from '@/lib/drops'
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
      price: '€89.95', badges: [], note: null, dropId: 'olympn-sport', category: 'hoodies', priceCents: 8995,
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
  it('opens with the drop across a full-bleed hero and one way in', async () => {
    const { container } = render(await HomePage())
    expect(screen.getByRole('heading', { level: 1, name: 'OLYMPN Sport' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bekijk de hoodies' })).toHaveAttribute('href', '/collections/olympn-sport')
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

  it('shows the two pieces, each with its four colours', async () => {
    render(await HomePage())
    for (const name of ['Oversized hoodie', 'Relaxed hoodie']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument()
      expect(within(screen.getByRole('list', { name: `Kleuren van de ${name.toLowerCase()}` })).getAllByRole('button')).toHaveLength(4)
    }
  })

  it('shows a colour large when it is chosen', async () => {
    render(await HomePage())
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Rose Red' })).toBeInTheDocument()
    const colours = screen.getByRole('list', { name: 'Kleuren van de oversized hoodie' })
    // Pointing at a swatch shows it large without choosing it.
    fireEvent.mouseEnter(within(colours).getByRole('button', { name: 'Pistachio' }))
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Pistachio' })).toBeInTheDocument()
    expect(within(colours).getByRole('button', { name: 'Pistachio' })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.mouseLeave(within(colours).getByRole('button', { name: 'Pistachio' }))
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Rose Red' })).toBeInTheDocument()
    fireEvent.click(within(colours).getByRole('button', { name: 'Mocha' }))
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Mocha' })).toBeInTheDocument()
    expect(within(colours).getByRole('button', { name: 'Mocha' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(colours).getByRole('button', { name: 'Rose Red' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('links a piece to the drop until it is in the shop, then to the piece with its price', async () => {
    const { unmount } = render(await HomePage())
    expect(screen.getByRole('link', { name: 'Oversized hoodie' })).toHaveAttribute('href', '/collections/olympn-sport')
    unmount()
    mockGetShopProducts.mockResolvedValue([product('olympn-sport-oversized-hoodie-rose-red', 'OLYMPN Sport Oversized Hoodie Rose Red')])
    render(await HomePage())
    expect(screen.getByRole('link', { name: 'Oversized hoodie' })).toHaveAttribute('href', '/shop/olympn-sport-oversized-hoodie-rose-red')
    expect(screen.getByText('€89.95')).toBeInTheDocument()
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
    expect(screen.getByRole('heading', { level: 2, name: 'Relaxed hoodie' })).toBeInTheDocument()
  })
})
