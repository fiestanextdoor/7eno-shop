import { render, screen, within } from '@testing-library/react'
import type { ShopProduct } from '@/lib/catalog'
import { DROPS } from '@/lib/drops'
import { useCartStore } from '@/store/cart'
import { MAIN_NAV } from '@/lib/nav'
import type { TileProduct } from '@/lib/tiles'
import HomePage from './page'

const mockGetShopProducts = jest.fn()
const mockIsPreviewSession = jest.fn()

jest.mock('../lib/catalog', () => ({ getShopProducts: (...args: unknown[]) => mockGetShopProducts(...args) }))
jest.mock('../lib/preview-session', () => ({ isPreviewSession: () => mockIsPreviewSession() }))
// Each colour is its own product with one variant per size, as Printful delivers it.
jest.mock('../lib/tiles', () => ({
  toTiles: async (products: { slug: string; name: string; id: string }[]): Promise<TileProduct[]> =>
    products.map((p) => ({
      slug: p.slug, href: `/shop/${p.slug}`, name: p.name, image: `/img/${p.slug}.png`, imageAlt: p.name,
      price: '€89,95', badges: [], note: null, dropId: 'olympn-sport', category: 'hoodies', priceCents: 8995,
      quick: {
        provider: 'printful', productId: p.id, soldOut: false, colours: [],
        variants: ['S', 'M', 'L'].map((size) => ({
          provider: 'printful', productId: p.id, id: `${p.slug}-${size}`, name: `${p.name} / ${size}`, size, color: '',
          colorCode: '', priceCents: 8995, currency: 'EUR', inStock: true, imageUrl: null,
        })),
      },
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
  useCartStore.setState({ items: [], isCartOpen: false })
})

afterEach(() => jest.restoreAllMocks())

const IN_SHOP = [
  product('olympn-sport-oversized-hoodie-pistachio', 'OLYMPN Sport Oversized Hoodie Pistachio'),
  product('olympn-sport-oversized-hoodie-mocha', 'OLYMPN Sport Oversized Hoodie Mocha'),
  product('olympn-sport-relaxed-hoodie-dune', 'OLYMPN Sport Relaxed Hoodie Dune'),
]

describe('home', () => {
  it('opens with the wordmark as the heading, the model, and only two buttons', async () => {
    const { container } = render(await HomePage())
    expect(screen.getByRole('heading', { level: 1, name: '7ENO' })).toBeInTheDocument()
    const hero = screen.getByRole('region', { name: 'Editie 02, OLYMPN Sport' })
    expect(within(hero).getByRole('img', { name: 'Model in de OLYMPN Sport Relaxed hoodie in Dune' })).toBeInTheDocument()
    expect(within(hero).getByRole('link', { name: 'Shop de drop' })).toHaveAttribute('href', '#shop')
    expect(within(hero).getByRole('link', { name: 'Het verhaal' })).toHaveAttribute('href', '#drop')
    expect(hero.querySelectorAll('p')).toHaveLength(0)
    expect(container.querySelectorAll('video')).toHaveLength(0)
  })

  it('states the four promises with the amounts from the shipping rules', async () => {
    render(await HomePage())
    const usps = screen.getByRole('region', { name: 'Onze beloftes' })
    expect(within(usps).getAllByRole('listitem')).toHaveLength(4)
    expect(usps).toHaveTextContent('Gratis verzending vanaf €75')
  })

  it('is the shop: two product cards, each with its name, colours and the picture still to be made', async () => {
    const { container } = render(await HomePage())
    expect(MAIN_NAV[0]).toMatchObject({ label: 'Shop', href: '/#shop' })
    const shop = container.querySelector<HTMLElement>('#shop')!
    expect(within(shop).getByRole('heading', { level: 2, name: 'Kies je fit' })).toBeInTheDocument()
    expect(within(shop).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Oversized hoodie', 'Relaxed hoodie'])
    expect(within(shop).getAllByText('Modelfoto · nog te maken · staand 4:5')).toHaveLength(2)
    expect(within(shop).getByText('Pistachio / Rose Red / Mocha / Obsidian')).toBeInTheDocument()
  })

  it('leads each card to the drop while its hoodie is not in the shop', async () => {
    const { container } = render(await HomePage())
    const links = within(container.querySelector<HTMLElement>('#shop')!).getAllByRole('link')
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/collections/olympn-sport', '/collections/olympn-sport'])
    expect(within(links[0]).getByText('Binnenkort beschikbaar')).toBeInTheDocument()
  })

  it('leads each card to the product page, with the price, once a colour is in the shop', async () => {
    mockGetShopProducts.mockResolvedValue(IN_SHOP)
    const { container } = render(await HomePage())
    const links = within(container.querySelector<HTMLElement>('#shop')!).getAllByRole('link')
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/shop/olympn-sport-oversized-hoodie-pistachio', '/shop/olympn-sport-relaxed-hoodie-dune'])
    expect(within(links[0]).getByText('€89,95')).toBeInTheDocument()
  })

  it('tells the campaign and the myth, each with the way back to the shop or its three cards', async () => {
    const { container } = render(await HomePage())
    const drop = container.querySelector<HTMLElement>('#drop')!
    expect(within(drop).getByRole('heading', { level: 2 })).toHaveTextContent('DivineAuthority.')
    expect(within(drop).getByRole('link', { name: 'Kies je fit' })).toHaveAttribute('href', '#shop')
    const myth = container.querySelector<HTMLElement>('#mythe')!
    expect(within(myth).getByRole('heading', { level: 2, name: 'De mythe achter 7ENO' })).toBeInTheDocument()
    expect(within(myth).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['De bliksem', 'De olijfkrans', 'De Olympus'])
  })

  it('signs members up through the waitlist form', async () => {
    render(await HomePage())
    const members = screen.getByRole('region', { name: 'Betreed de Olympus' })
    expect(members).toHaveTextContent('Word 7ONE. Schrijf je in en hoor als eerste wanneer een nieuwe drop live gaat.')
    expect(within(members).getByLabelText('E-mailadres')).toHaveAttribute('type', 'email')
    expect(within(members).getByRole('button', { name: 'Inschrijven' })).toBeInTheDocument()
  })

  it('keeps rendering when the shop cannot be reached', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined)
    mockGetShopProducts.mockRejectedValue(new Error('offline'))
    render(await HomePage())
    expect(screen.getByRole('heading', { level: 3, name: 'Relaxed hoodie' })).toBeInTheDocument()
  })
})
