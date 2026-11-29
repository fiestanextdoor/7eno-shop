import { render, screen, fireEvent } from '@testing-library/react'
import ProductTile from './ProductTile'
import type { TileProduct } from '@/lib/tiles'

const tile: TileProduct = {
  slug: 'olympn-sport-oversized-hoodie-mocha',
  href: '/shop/olympn-sport-oversized-hoodie-mocha',
  name: 'OLYMPN Sport Oversized Hoodie Mocha',
  image: '/drops/olympn-sport/mocha.webp',
  imageAlt: 'OLYMPN Sport Oversized Hoodie Mocha',
  price: '€64,95',
  badges: ['coming'],
  note: 'Vanaf 1 november 2026 om 12:00 CET',
  dropId: 'olympn-sport',
  category: 'hoodies',
  priceCents: 6495,
}

describe('ProductTile', () => {
  it('links the whole tile to the product page', () => {
    render(<ProductTile product={tile} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/shop/olympn-sport-oversized-hoodie-mocha')
    expect(screen.getByRole('heading', { name: 'OLYMPN Sport Oversized Hoodie Mocha' })).toBeInTheDocument()
  })

  it('renders the name as h3 by default and as h2 under a page heading', () => {
    const { rerender } = render(<ProductTile product={tile} />)
    expect(screen.getByRole('heading', { level: 3, name: tile.name })).toBeInTheDocument()
    rerender(<ProductTile product={tile} headingLevel="h2" />)
    expect(screen.getByRole('heading', { level: 2, name: tile.name })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 3 })).toBeNull()
  })

  it('lazy-loads the image by default and eagerly in the first row', () => {
    const { rerender } = render(<ProductTile product={tile} />)
    expect(screen.getByRole('img', { name: tile.imageAlt })).toHaveAttribute('loading', 'lazy')
    rerender(<ProductTile product={tile} eager />)
    expect(screen.getByRole('img', { name: tile.imageAlt })).toHaveAttribute('loading', 'eager')
  })

  it('shows price, badge and release note', () => {
    render(<ProductTile product={tile} />)
    expect(screen.getByText('€64,95')).toBeInTheDocument()
    expect(screen.getByText('Binnenkort')).toBeInTheDocument()
    expect(screen.getByText('Vanaf 1 november 2026 om 12:00 CET')).toBeInTheDocument()
  })

  it('keeps the 4:5 frame with a placeholder when there is no image', () => {
    const { container } = render(<ProductTile product={{ ...tile, image: null }} />)
    expect(screen.queryByRole('img')).toBeNull()
    expect(container.querySelector('.placeholder')).not.toBeNull()
  })

  it('offers "Add to cart" only with quick-add data and a handler', () => {
    const onQuickAdd = jest.fn()
    const quick = {
      provider: 'printful' as const, productId: 'p1', variants: [], soldOut: false, colours: [],
    }
    const { rerender } = render(<ProductTile product={tile} onQuickAdd={onQuickAdd} />)
    expect(screen.queryByRole('button')).toBeNull()
    rerender(<ProductTile product={{ ...tile, quick }} onQuickAdd={onQuickAdd} />)
    const button = screen.getByRole('button', { name: `${tile.name} in winkelwagen` })
    expect(button.closest('a')).toBeNull()
    fireEvent.click(button)
    expect(onQuickAdd).toHaveBeenCalled()
    rerender(<ProductTile product={{ ...tile, quick: { ...quick, soldOut: true } }} onQuickAdd={onQuickAdd} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
