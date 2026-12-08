import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import FitCarousel from './FitCarousel'

const PRODUCTS = [
  { slug: 'fallen-angels-tee', name: 'Fallen Angels Tee' },
  { slug: 'sporttas', name: 'Sporttas' },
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
  })

  it('runs the lightning swap first when motion is fine, so the name changes later', async () => {
    prefer('no-preference')
    nearAtOnce()
    render(carousel)
    await waitFor(() => expect(stage()).toHaveAttribute('data-draggable'))
    fireEvent.click(screen.getByRole('button', { name: 'Volgend product' }))
    expect(heading()).toHaveTextContent('Fallen Angels Tee')
    await waitFor(() => expect(heading()).toHaveTextContent('Sporttas'), { timeout: 2000 })
  })

  it('without a script: no focusable stage or drag hint, and the other product stands below', () => {
    const html = renderToString(carousel)
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('pijltjestoetsen')
    expect(html).toMatch(/<noscript[^>]*>[\s\S]*Sporttas[\s\S]*<\/noscript>/)
  })
})
