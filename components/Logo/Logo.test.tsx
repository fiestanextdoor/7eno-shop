import { render, screen } from '@testing-library/react'
import { BEELDMERK, WORDMARK, widthAt } from '@/lib/brand'
import Logo, { LogoBadge, LogoWordmark } from './Logo'

const src = (img: HTMLElement) => decodeURIComponent(img.getAttribute('src') ?? '')

describe('Logo', () => {
  it('renders the Varsity wordmark by default', () => {
    render(<LogoWordmark />)
    expect(src(screen.getByRole('img', { name: '7ENO' }))).toContain('/brand/7eno-wordmark-varsity.png')
  })

  it('gives the image explicit dimensions from the natural ratio of the file', () => {
    render(<LogoWordmark height={40} />)
    const img = screen.getByRole('img', { name: '7ENO' })
    expect(img).toHaveAttribute('width', String(widthAt(WORDMARK.varsity, 40)))
    expect(img).toHaveAttribute('height', '40')
    expect(src(img)).toContain(WORDMARK.varsity.src)
  })

  it('reserves the Maritime box with the same explicit dimensions', () => {
    render(<LogoWordmark variant="maritime" height={48} />)
    const img = screen.getByRole('img', { name: '7ENO' })
    expect(img).toHaveAttribute('width', String(widthAt(WORDMARK.maritime, 48)))
    expect(img).toHaveAttribute('height', '48')
  })

  it('uses the Maritime wordmark on navy surfaces', () => {
    render(<LogoWordmark variant="maritime" />)
    expect(src(screen.getByRole('img', { name: '7ENO' }))).toContain('/brand/7eno-wordmark-maritime.png')
  })

  it('loads eagerly when it is above the fold', () => {
    render(<LogoWordmark priority />)
    const img = screen.getByRole('img', { name: '7ENO' })
    expect(img).toHaveAttribute('loading', 'eager')
    // High priority is for the page's largest picture, not the small header logo.
    expect(img).not.toHaveAttribute('fetchpriority')
  })

  it('renders the mark as decoration', () => {
    const { container } = render(<LogoBadge variant="varsity" size={48} />)
    const img = container.querySelector('img') as HTMLImageElement
    expect(img).toHaveAttribute('alt', '')
    expect(src(img)).toContain(BEELDMERK.varsity.src)
  })

  it('keeps the default export as a wordmark', () => {
    render(<Logo />)
    expect(screen.getByRole('img', { name: '7ENO' })).toBeInTheDocument()
  })
})
