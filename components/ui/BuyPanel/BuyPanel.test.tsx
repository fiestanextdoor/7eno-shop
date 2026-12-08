import { fireEvent, render, screen } from '@testing-library/react'
import { usePurchase } from '@/hooks/usePurchase'
import { DROPS, toDropView } from '@/lib/drops'
import type { InfoSection } from '@/lib/product-copy'
import { useCartStore } from '@/store/cart'
import type { NormalizedVariant } from '@/types/catalog'
import BuyPanel, { type BuyPanelProduct, type BuyPanelSizeGuide } from './BuyPanel'

const [, sport] = DROPS
const DROP = toDropView(sport, Date.parse('2026-11-02T10:00:00Z'))
const INFO: InfoSection[] = [
  { title: 'Details', lines: ['Heavyweight cotton'] },
  { title: 'Pasvorm', lines: ['Oversized'] },
  { title: 'Verzending en retourneren', lines: ['Retourneren kan binnen 14 dagen'] },
]
const GUIDE: BuyPanelSizeGuide = {
  category: 'Hoodies',
  guide: { unit: 'cm', sizes: ['S', 'M'], rows: [{ label: 'Chest', values: { S: '104', M: '110' } }] },
}
const NAME = 'OLYMPN Sport Oversized Hoodie Mocha'

function variant(id: string, size: string, inStock = true): NormalizedVariant {
  return {
    provider: 'printful', productId: 'p1', id, name: `${NAME} / ${size}`, size, color: 'Mocha',
    colorCode: '#9E7551', priceCents: 6495, currency: 'EUR', inStock, imageUrl: null,
  }
}

const SIZES = [variant('s', 'S'), variant('m', 'M'), variant('l', 'L', false)]

function Harness({
  product = {},
  variants = SIZES,
  sizeGuide = GUIDE,
}: {
  product?: Partial<BuyPanelProduct>
  variants?: NormalizedVariant[]
  sizeGuide?: BuyPanelSizeGuide | null
}) {
  const full: BuyPanelProduct = {
    name: NAME,
    slug: 'olympn-sport-oversized-hoodie-mocha',
    purchasable: true,
    soldOut: false,
    ...product,
  }
  const purchase = usePurchase({
    provider: 'printful',
    productId: 'p1',
    productName: full.name,
    variants,
    soldOut: full.soldOut,
    imageFor: () => '/drops/olympn-sport/mocha.webp',
  })
  return (
    <BuyPanel
      product={full}
      drop={DROP}
      siblings={[]}
      purchase={purchase}
      sizeGuide={sizeGuide}
      modelNote="Model is 1,85 m and wears L"
      info={INFO}
      anchors={{ sizes: 'sizes', notify: 'notify' }}
    />
  )
}

beforeEach(() => {
  useCartStore.setState({ items: [], isCartOpen: false })
  window.history.replaceState({}, '', '/shop/olympn-sport-oversized-hoodie-mocha')
})

describe('BuyPanel', () => {
  it('shows the edition, the name, the price and the accordions', () => {
    render(<Harness />)
    expect(screen.getByRole('link', { name: 'Editie 02 · OLYMPN Sport' })).toHaveAttribute('href', '/collections/olympn-sport')
    expect(screen.getByRole('heading', { level: 1, name: NAME })).toBeInTheDocument()
    expect(screen.getByText('€64,95')).toBeInTheDocument()
    for (const title of ['Details', 'Pasvorm', 'Verzending en retourneren']) {
      expect(screen.getAllByText(title).some((el) => el.closest('summary'))).toBe(true)
    }
  })

  it('adds the chosen size to the cart store', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'Kies een maat' }))
    expect(useCartStore.getState().items).toHaveLength(0)
    expect(document.activeElement).toHaveAttribute('role', 'radio')
    fireEvent.click(screen.getByRole('radio', { name: 'M' }))
    fireEvent.click(screen.getByRole('button', { name: 'In winkelwagen' }))
    expect(useCartStore.getState().items).toMatchObject([
      { variantId: 'm', productName: NAME, price: '64.95', quantity: 1, imageUrl: '/drops/olympn-sport/mocha.webp' },
    ])
    expect(screen.getByRole('button', { name: 'Toegevoegd' })).toBeInTheDocument()
  })

  it('turns the button into the notify button for a sold-out size', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('radio', { name: 'L (uitverkocht)' }))
    expect(screen.queryByRole('button', { name: /In winkelwagen|Kies een maat/ })).toBeNull()
    expect(screen.getByText('Deze maat is uitverkocht.')).toBeInTheDocument()
    expect(screen.getByLabelText('Mail mij als het er weer is')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Houd me op de hoogte' })).toBeInTheDocument()
    expect(useCartStore.getState().items).toEqual([])
  })

  it('shows Sold out and the notify button straight away for a sold-out product', () => {
    render(<Harness product={{ soldOut: true }} variants={[variant('s', 'S', false), variant('m', 'M', false)]} />)
    expect(screen.getByText('Uitverkocht')).toBeInTheDocument()
    expect(screen.getByText('Uitverkocht.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Houd me op de hoogte' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio').every((r) => r.getAttribute('data-sold-out') === 'true')).toBe(true)
  })

  it('offers a waitlist instead of sizes and add-to-cart before the release', () => {
    render(<Harness product={{ purchasable: false, releaseLabel: '1 november 2026 om 12:00 CET' }} />)
    expect(screen.queryByRole('button', { name: /In winkelwagen|Kies een maat/ })).toBeNull()
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(screen.getByText('Binnenkort')).toBeInTheDocument()
    expect(screen.getByText('Vanaf 1 november 2026 om 12:00 CET')).toBeInTheDocument()
    expect(screen.getByLabelText('Mail mij als de drop opent')).toBeInTheDocument()
  })

  it('skips the size picker for a one-size product and adds straight away', () => {
    render(<Harness variants={[variant('one', 'One size')]} />)
    expect(screen.queryByRole('radiogroup', { name: 'Maat' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Maattabel' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'In winkelwagen' }))
    expect(useCartStore.getState().items.map((i) => i.variantId)).toEqual(['one'])
  })

  it('can only be waitlisted when there are no variants', () => {
    render(<Harness variants={[]} sizeGuide={null} />)
    expect(screen.queryByText(/€/)).toBeNull()
    expect(screen.queryByRole('button', { name: /In winkelwagen|Kies een maat/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Houd me op de hoogte' })).toBeInTheDocument()
  })

  it('shows a Fit row with the cut from the name and the model note, also before the release', () => {
    const { unmount } = render(<Harness />)
    const fit = screen.getByTestId('fit')
    expect(fit).toHaveTextContent('Oversized: ruim in het lijf en de mouwen.')
    expect(fit).toHaveTextContent('Model is 1,85 m and wears L')
    unmount()
    render(<Harness product={{ purchasable: false, releaseLabel: '1 november 2026 om 12:00 CET' }} />)
    expect(screen.getByTestId('fit')).toHaveTextContent('Model is 1,85 m and wears L')
  })

  it('tells how far the cart is from free shipping once a piece is added', () => {
    render(<Harness />)
    expect(screen.queryByText(/gratis verzending/)).toBeNull()
    fireEvent.click(screen.getByRole('radio', { name: 'M' }))
    fireEvent.click(screen.getByRole('button', { name: 'In winkelwagen' }))
    expect(screen.getByText('Nog €10,05 tot gratis verzending.')).toBeInTheDocument()
  })

  it('opens the size guide from the size row and shows the model note', () => {
    render(<Harness />)
    expect(screen.getAllByText('Model is 1,85 m and wears L').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: 'Maattabel' }))
    expect(screen.getByRole('dialog', { name: 'Maattabel Hoodies' })).toBeInTheDocument()
  })
})
