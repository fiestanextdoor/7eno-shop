import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { useCartStore } from '@/store/cart'
import type { NormalizedVariant } from '@/types/catalog'
import FitCarousel, { type SpinProduct } from './FitCarousel'

const PRODUCTS: SpinProduct[] = [
  { slug: 'fallen-angels-tee', name: 'Fallen Angels Tee', angel: { src: '/products/engelen/buste-gevallen.webp', width: 2560, height: 3200 } },
  { slug: 'sporttas', name: 'Sporttas', angel: { src: '/products/engelen/buste-aarts.webp', width: 2560, height: 3200 } },
]

const carousel = <FitCarousel products={PRODUCTS} waitlistHref="#wachtlijst" />
const stage = () => screen.getByRole('group', { name: /Sleep of gebruik de pijltjestoetsen/ })
const heading = () => screen.getByRole('heading', { level: 3 })

const originalMatchMedia = window.matchMedia

/** The browser's motion setting; any other query does not match. */
function prefer(motion: 'reduce' | 'no-preference') {
  window.matchMedia = ((query: string) => ({
    ...originalMatchMedia(query),
    matches: query === `(prefers-reduced-motion: ${motion})`,
  })) as typeof window.matchMedia
}

/** The section is near at once, so the motion layer loads. */
function nearAtOnce() {
  window.IntersectionObserver = class {
    constructor(private readonly callback: IntersectionObserverCallback) {}
    observe() {
      this.callback([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
    }
    disconnect() {}
  } as unknown as typeof IntersectionObserver
}

const variant = (id: string, size: string): NormalizedVariant => ({
  provider: 'printful', productId: 'p1', id, name: `Fallen Angels Tee / ${size}`, size, color: 'Black', colorCode: '#000000',
  priceCents: 3500, currency: 'EUR', inStock: true, imageUrl: null,
})

afterEach(() => {
  window.matchMedia = originalMatchMedia
  delete (window as { IntersectionObserver?: unknown }).IntersectionObserver
  jest.restoreAllMocks()
})

describe('FitCarousel', () => {
  it('turns one picture per arrow key on the focused stage, and leaves other keys alone', () => {
    const src = jest.spyOn(HTMLImageElement.prototype, 'src', 'set')
    render(carousel)
    stage().focus()
    expect(fireEvent.keyDown(stage(), { key: 'ArrowRight' })).toBe(false)
    expect(src).toHaveBeenCalledWith('/products/fallen-angels-tee/spin/010.webp')
    fireEvent.keyDown(stage(), { key: 'ArrowLeft' })
    fireEvent.keyDown(stage(), { key: 'ArrowLeft' })
    expect(src).toHaveBeenCalledWith('/products/fallen-angels-tee/spin/350.webp')
    expect(fireEvent.keyDown(stage(), { key: 'Enter' })).toBe(true)
  })

  it('shows the new product\'s still until its own frame is drawn, never the old picture under the new name', () => {
    // Tee frames load, sporttas frames do not arrive.
    jest.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    jest.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockImplementation(function (this: HTMLImageElement) {
      return this.src.includes('sporttas') ? 0 : 1200
    })
    const drawImage = jest.fn()
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as unknown as RenderingContext)
    render(carousel)
    fireEvent.keyDown(stage(), { key: 'ArrowRight' })
    expect(drawImage).toHaveBeenCalledTimes(1)
    expect(stage()).toHaveAttribute('data-live')

    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    expect(heading()).toHaveTextContent('Sporttas')
    expect(stage()).not.toHaveAttribute('data-live')
    expect(screen.getByRole('img', { name: 'Sporttas, voorkant' })).toHaveAttribute('src', '/products/sporttas/spin/000.webp')
    expect(drawImage).toHaveBeenCalledTimes(1)
  })

  it('swaps at once when the visitor prefers reduced motion', async () => {
    prefer('reduce')
    nearAtOnce()
    render(carousel)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    expect(heading()).toHaveTextContent('Sporttas')
    expect(screen.getByText('02 / 02')).toBeInTheDocument()
    // The mirror is right at once: the block and the sporttas angel, with nothing left inline.
    const block = stage().closest('[data-mirrored]')
    expect(block).not.toBeNull()
    const angel = document.querySelector<HTMLElement>('[data-angel="1"]')!
    expect(angel).toHaveAttribute('data-active')
    expect(angel.style.opacity).toBe('')
  })

  it('runs the moving swap first when motion is fine, so the name changes later', async () => {
    prefer('no-preference')
    nearAtOnce()
    render(carousel)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    expect(heading()).toHaveTextContent('Fallen Angels Tee')
    await waitFor(() => expect(heading()).toHaveTextContent('Sporttas'), { timeout: 2000 })
  })

  it('leaves nothing inline once a moving swap has landed', async () => {
    prefer('no-preference')
    nearAtOnce()
    const { container } = render(<FitCarousel products={PRODUCTS} waitlistHref="#wachtlijst" head={<h2 data-head-line>Kies je fit</h2>} />)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    await waitFor(() => expect(heading()).toHaveTextContent('Sporttas'), { timeout: 2000 })
    // Landed when the old angel no longer carries the glide.
    await waitFor(() => expect(container.querySelector<HTMLElement>('[data-angel="0"]')!.style.transform).toBe(''), { timeout: 3000 })
    const info = heading().parentElement!
    const moved = [...container.querySelectorAll<HTMLElement>('[data-angel], [data-line], [data-head-line]'), info]
    moved.forEach((el) => {
      expect(el.style.opacity).toBe('')
      expect(el.style.visibility).toBe('')
      expect(el.style.transform).toBe('')
      expect(el.style.pointerEvents).toBe('')
    })
  }, 10000)

  it('can be taken off the page halfway through a swap', async () => {
    prefer('no-preference')
    nearAtOnce()
    const { unmount } = render(carousel)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(() => unmount()).not.toThrow()
    // The rest of the timeline would have fired here; nothing may run on the unmounted carousel.
    await new Promise((resolve) => setTimeout(resolve, 800))
  })

  it('without a script: no focusable stage or drag hint, and the other product stands below', () => {
    const html = renderToString(carousel)
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('pijltjestoetsen')
    expect(html).toMatch(/<noscript[^>]*>[\s\S]*Sporttas[\s\S]*<\/noscript>/)
  })

  it('mirrors every second product and keeps the angels as decoration that only the active one shows', () => {
    const { container } = render(carousel)
    const block = container.firstElementChild as HTMLElement
    const angels = container.querySelectorAll('[data-angel]')
    expect(angels).toHaveLength(2)
    angels.forEach((angel) => {
      expect(angel.closest('[aria-hidden="true"]')).not.toBeNull()
      expect(angel.querySelector('img')).toHaveAttribute('alt', '')
    })
    expect(block).not.toHaveAttribute('data-mirrored')
    expect(angels[0]).toHaveAttribute('data-active')
    expect(angels[1]).toHaveAttribute('data-mirrored')

    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    expect(block).toHaveAttribute('data-mirrored')
    expect(angels[0]).not.toHaveAttribute('data-active')
    expect(angels[1]).toHaveAttribute('data-active')
  })

  it('keeps a click made during a swap and runs it when the swap lands', async () => {
    prefer('no-preference')
    nearAtOnce()
    render(carousel)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    await waitFor(() => expect(heading()).toHaveTextContent('Sporttas'), { timeout: 2500 })
    await waitFor(() => expect(heading()).toHaveTextContent('Fallen Angels Tee'), { timeout: 4500 })
    expect(screen.getByText('01 / 02')).toBeInTheDocument()
  }, 12000)

  it('adds up the clicks made during a swap: three times next lands on the second product', async () => {
    prefer('no-preference')
    nearAtOnce()
    render(carousel)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    const next = screen.getByRole('button', { name: 'Volgend product' })
    fireEvent.click(next)
    fireEvent.click(next)
    fireEvent.click(next)
    await waitFor(() => expect(heading()).toHaveTextContent('Sporttas'), { timeout: 2500 })
    // The two extra steps add up to a full round: no second swap.
    await new Promise((resolve) => setTimeout(resolve, 2500))
    expect(heading()).toHaveTextContent('Sporttas')
    expect(screen.getByText('02 / 02')).toBeInTheDocument()
  }, 10000)

  it('without shop data: no price, no sizes, "Binnenkort beschikbaar" and the waitlist', () => {
    render(carousel)
    expect(screen.getByText('Binnenkort beschikbaar')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Op de wachtlijst' })).toHaveAttribute('href', '#wachtlijst')
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /winkelwagen|Kies een maat/ })).not.toBeInTheDocument()
  })

  it('with shop data: the price, a real size choice and "In winkelwagen" that fills the cart', async () => {
    useCartStore.setState({ items: [] })
    const forSale: SpinProduct[] = [
      { ...PRODUCTS[0], buy: { provider: 'printful', productId: 'p1', soldOut: false, variants: [variant('v-s', 'S'), variant('v-m', 'M')] } },
      PRODUCTS[1],
    ]
    render(<FitCarousel products={forSale} waitlistHref="#wachtlijst" />)
    expect(screen.queryByText('Binnenkort beschikbaar')).not.toBeInTheDocument()
    // The buy block is its own chunk, loaded only for a product that is for sale.
    expect(await screen.findByText(/35,00/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Kies een maat' })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: 'M' }))
    fireEvent.click(screen.getByRole('button', { name: 'In winkelwagen' }))
    expect(useCartStore.getState().items).toEqual([expect.objectContaining({ variantId: 'v-m', productName: 'Fallen Angels Tee', quantity: 1 })])
  })

  it('without a script never shows a buy button, only the waitlist', () => {
    const forSale: SpinProduct[] = PRODUCTS.map((p) => ({ ...p, buy: { provider: 'printful', productId: 'p1', soldOut: false, variants: [variant('v-s', 'S'), variant('v-m', 'M')] } }))
    const html = renderToString(<FitCarousel products={forSale} waitlistHref="#wachtlijst" />)
    const fallback = html.match(/<noscript[^>]*>([\s\S]*)<\/noscript>/)![1]
    expect(fallback).toContain('Op de wachtlijst')
    expect(fallback).not.toContain('winkelwagen')
  })
})
