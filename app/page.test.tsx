import { fireEvent, render, screen, within } from '@testing-library/react'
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
    expect(hero).toHaveTextContent('Editie 02OLYMPN Sport')
    expect(hero).toHaveTextContent('Twee hoodiesVier kleuren')
    expect(container.querySelectorAll('video')).toHaveLength(0)
  })

  it('shows the two hoodies under the hero, each with a link that opens it in the shop', async () => {
    render(await HomePage())
    const band = screen.getByRole('region', { name: 'De twee hoodies' })
    expect(within(band).getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Oversized', 'Relaxed'])
    const link = within(band).getByRole('link', { name: 'Shop relaxed' })
    expect(link).toHaveAttribute('href', '#shop')
    fireEvent.click(link)
    expect(screen.getByRole('heading', { level: 3, name: 'Relaxed hoodie' })).toBeInTheDocument()
  })

  it('states the four promises with the amounts from the shipping rules', async () => {
    render(await HomePage())
    const usps = screen.getByRole('region', { name: 'Onze beloftes' })
    expect(within(usps).getAllByRole('listitem')).toHaveLength(4)
    expect(usps).toHaveTextContent('Gratis verzending vanaf €75')
  })

  it('is the shop: the menu item lands on the section, which first shows only the two hoodies', async () => {
    const { container } = render(await HomePage())
    expect(MAIN_NAV[0]).toMatchObject({ label: 'Shop', href: '/#shop' })
    const shop = container.querySelector<HTMLElement>('#shop')!
    expect(within(shop).getByRole('heading', { level: 2, name: 'Kies je fit' })).toBeInTheDocument()
    expect(within(shop).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['Kies de Oversized hoodie', 'Kies de Relaxed hoodie'])
    expect(within(shop).queryByRole('heading', { level: 3 })).toBeNull()
  })

  it('shows the chosen fit with its colours, and swaps the picture on a colour', async () => {
    render(await HomePage())
    fireEvent.click(screen.getByRole('button', { name: 'Kies de Oversized hoodie' }))
    expect(screen.getByRole('heading', { level: 3, name: 'Oversized hoodie' })).toHaveFocus()
    expect(within(document.querySelector<HTMLElement>('#shop')!).getByText('Oversized fit. Valt ruim, met een lage schouder.')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Pistachio' })).toBeInTheDocument()
    const colours = within(screen.getByRole('radiogroup', { name: 'Kleur' })).getAllByRole('radio')
    expect(colours.map((c) => c.getAttribute('aria-label'))).toEqual(['Pistachio', 'Rose Red', 'Mocha', 'Obsidian'])
    fireEvent.click(screen.getByRole('radio', { name: 'Mocha' }))
    expect(screen.getByRole('img', { name: 'Oversized hoodie in Mocha' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Mocha' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('Kleur · Mocha')).toBeInTheDocument()
  })

  it('switches straight to the other fit', async () => {
    render(await HomePage())
    fireEvent.click(screen.getByRole('button', { name: 'Kies de Oversized hoodie' }))
    const fit = screen.getByRole('radiogroup', { name: 'Fit' })
    expect(within(fit).getByRole('radio', { name: 'Oversized' })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(within(fit).getByRole('radio', { name: 'Relaxed' }))
    expect(screen.getByRole('heading', { level: 3, name: 'Relaxed hoodie' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Relaxed hoodie in Dune' })).toBeInTheDocument()
    expect(within(screen.getByRole('radiogroup', { name: 'Fit' })).getByRole('radio', { name: 'Relaxed' })).toHaveAttribute('aria-checked', 'true')
  })

  it('offers the alert instead of sizes while a colour is not in the shop', async () => {
    render(await HomePage())
    fireEvent.click(screen.getByRole('button', { name: 'Kies de Relaxed hoodie' }))
    expect(screen.getByText('Binnenkort beschikbaar')).toBeInTheDocument()
    expect(screen.getByLabelText('Mail mij als de drop opent')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /winkelmand|maat/i })).toBeNull()
  })

  it('puts the chosen product, colour and size in the cart and opens the cart', async () => {
    mockGetShopProducts.mockResolvedValue(IN_SHOP)
    render(await HomePage())
    fireEvent.click(screen.getByRole('button', { name: 'Kies de Oversized hoodie' }))
    expect(screen.getByText('€89,95')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Maattabel' })).toHaveAttribute('href', '/size-guide')
    fireEvent.click(screen.getByRole('radio', { name: 'Mocha' }))
    // A new colour is another product: no size is carried over, and none is chosen yet.
    const add = screen.getByRole('button', { name: 'Kies je maat' })
    expect(add).toBeDisabled()
    expect(useCartStore.getState().items).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: 'M' }))
    expect(screen.getByRole('button', { name: 'M' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Voeg toe aan winkelwagen · M' }))
    expect(screen.getByRole('button', { name: 'Toegevoegd aan winkelwagen' })).toBeInTheDocument()
    expect(useCartStore.getState().isCartOpen).toBe(true)
    expect(useCartStore.getState().items).toEqual([
      expect.objectContaining({
        provider: 'printful',
        productId: 'olympn-sport-oversized-hoodie-mocha',
        variantId: 'olympn-sport-oversized-hoodie-mocha-M',
        productName: 'OLYMPN Sport Oversized Hoodie Mocha',
        price: '89.95',
        quantity: 1,
        imageUrl: '/img/olympn-sport-oversized-hoodie-mocha.png',
      }),
    ])
  })

  it('drops the chosen size when the colour or the fit changes', async () => {
    mockGetShopProducts.mockResolvedValue(IN_SHOP)
    render(await HomePage())
    fireEvent.click(screen.getByRole('button', { name: 'Kies de Oversized hoodie' }))
    fireEvent.click(screen.getByRole('button', { name: 'L' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Mocha' }))
    expect(screen.getByRole('button', { name: 'L' })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'L' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Relaxed' }))
    expect(screen.getByRole('button', { name: 'Kies je maat' })).toBeDisabled()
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
    expect(screen.getByRole('button', { name: 'Kies de Relaxed hoodie' })).toBeInTheDocument()
  })
})
