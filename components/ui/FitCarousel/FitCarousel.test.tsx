import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { useCartStore } from '@/store/cart'
import type { NormalizedVariant } from '@/types/catalog'
import FitCarousel, { type SpinProduct } from './FitCarousel'

const PRODUCTS: SpinProduct[] = [
  {
    slug: 'fallen-angels-tee', name: 'Fallen Angels Tee', split: ['Fallen', 'Angels'],
    credit: <>Naar Gustave Doré, <i>Paradise Lost</i></>,
    angel: { src: '/products/engelen/buste-gevallen.webp', width: 2560, height: 3200 },
  },
  { slug: 'sporttas', name: 'Sporttas', split: ['Sport', 'tas'], angel: { src: '/products/engelen/buste-aarts.webp', width: 2560, height: 3200 } },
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
    expect(screen.getByText('Sporttas, 2 van 2')).toHaveAttribute('aria-live', 'polite')
    // The mirror is right at once: the block and the sporttas bust, no room opened and nothing left inline.
    const block = stage().closest('[data-mirrored]')
    expect(block).not.toBeNull()
    expect(block).not.toHaveAttribute('data-handover')
    const figure = document.querySelector<HTMLElement>('[data-figure="1"]')!
    expect(figure).toHaveAttribute('data-active')
    expect(figure.querySelector<HTMLElement>('[data-bust]')!.style.transform).toBe('')
  })

  it('runs the handover first when motion is fine, so the name changes behind the room', async () => {
    prefer('no-preference')
    nearAtOnce()
    render(carousel)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    expect(heading()).toHaveTextContent('Fallen Angels Tee')
    await waitFor(() => expect(heading()).toHaveTextContent('Sporttas'), { timeout: 2000 })
  })

  it('opens the room during a swap and leaves nothing inline once it has landed', async () => {
    prefer('no-preference')
    nearAtOnce()
    const { container } = render(carousel)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    const block = container.firstElementChild as HTMLElement
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    expect(block).toHaveAttribute('data-handover')
    await waitFor(() => expect(heading()).toHaveTextContent('Sporttas'), { timeout: 2000 })
    // Landed when the room is put away again.
    await waitFor(() => expect(block).not.toHaveAttribute('data-handover'), { timeout: 3000 })
    const moved = container.querySelectorAll<HTMLElement>('[data-bust], [data-word], [data-line], [data-gaze], [data-figure] ~ div')
    expect(moved.length).toBeGreaterThan(8)
    moved.forEach((el) => {
      expect(el.style.opacity).toBe('')
      expect(el.style.visibility).toBe('')
      expect(el.style.transform).toBe('')
      expect(el.style.clipPath).toBe('')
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

  it('splits the giant name around the bust as decoration, mirrors every second product and shows only the active one', () => {
    const { container } = render(carousel)
    const block = container.firstElementChild as HTMLElement
    const figures = container.querySelectorAll('[data-figure]')
    expect(figures).toHaveLength(2)
    figures.forEach((figure) => {
      expect(figure).toHaveAttribute('aria-hidden', 'true')
      expect(figure.querySelector('img')).toHaveAttribute('alt', '')
    })
    // First word behind the bust, second in front of it.
    expect([...figures[0].children].map((el) => el.getAttribute('data-word') ?? 'bust')).toEqual(['back', 'bust', 'front'])
    expect(figures[0]).toHaveTextContent('FallenAngels')
    expect(figures[1]).toHaveTextContent('Sporttas')
    expect(figures[1].querySelector('[data-bust]')).toHaveAttribute('data-mirrored')
    // The room's navy copies are decoration too.
    container.querySelectorAll('[data-product]').forEach((word) => expect(word.closest('[aria-hidden="true"]')).not.toBeNull())
    expect(block).not.toHaveAttribute('data-mirrored')
    expect(figures[0]).toHaveAttribute('data-active')
    expect(figures[1]).not.toHaveAttribute('data-active')

    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    expect(block).toHaveAttribute('data-mirrored')
    expect(figures[0]).not.toHaveAttribute('data-active')
    expect(figures[1]).toHaveAttribute('data-active')
    expect(screen.getByText('Sporttas, 2 van 2')).toHaveAttribute('aria-live', 'polite')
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

  it('without shop data: no price, no sizes, "Binnenkort beschikbaar", the credit and "Bekijk product" to the waitlist', () => {
    render(carousel)
    expect(screen.getByText('Binnenkort beschikbaar')).toBeInTheDocument()
    expect(screen.getByText('Paradise Lost').tagName).toBe('I')
    expect(screen.getByText(/Naar Gustave Doré,/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bekijk product' })).toHaveAttribute('href', '#wachtlijst')
    expect(screen.getAllByRole('heading')).toHaveLength(1)
    expect(screen.queryByText('Kies je fit')).not.toBeInTheDocument()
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
    expect(fallback).toContain('Bekijk product')
    expect(fallback).not.toContain('winkelwagen')
  })
})
