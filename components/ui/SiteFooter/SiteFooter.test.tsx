import { render, screen, within } from '@testing-library/react'
import SiteFooter from './SiteFooter'
import { MAIN_NAV } from '@/lib/nav'

describe('SiteFooter', () => {
  it('repeats the main navigation', () => {
    render(<SiteFooter nav={MAIN_NAV} />)
    const shop = screen.getByRole('navigation', { name: 'Shop' })
    for (const item of MAIN_NAV) {
      expect(shop.querySelector(`a[href="${item.href}"]`)).toHaveTextContent(item.label)
    }
  })

  it('links help, contact and the legal pages', () => {
    render(<SiteFooter nav={MAIN_NAV} />)
    const help = screen.getByRole('navigation', { name: 'Hulp' })
    expect(within(help).getByRole('link', { name: 'Maattabel' })).toHaveAttribute('href', '/size-guide')
    expect(within(help).getByRole('link', { name: 'Veelgestelde vragen' })).toHaveAttribute('href', '/faq')
    expect(within(help).getByRole('link', { name: 'Retourneren' })).toHaveAttribute('href', '/returns')
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact')
    // One line, "Voorwaarden & privacy", made of two links.
    expect(screen.getByRole('link', { name: 'Voorwaarden' })).toHaveAttribute('href', '/terms')
    expect(screen.getByRole('link', { name: 'privacy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByText('Voorwaarden').closest('p')).toHaveTextContent('Voorwaarden & privacy')
    expect(screen.queryByRole('link', { name: 'Archive' })).toBeNull()
  })

  it('carries the copyright line without slogan or KvK number', () => {
    render(<SiteFooter nav={MAIN_NAV} />)
    expect(screen.getByText('© 2026 7ENO')).toBeInTheDocument()
    expect(screen.queryByText(/KvK/)).toBeNull()
    expect(screen.queryByText(/Made to order/)).toBeNull()
  })

  it('offers drop alerts', () => {
    render(<SiteFooter nav={MAIN_NAV} />)
    expect(screen.getByText('Mail bij een nieuwe drop')).toBeInTheDocument()
    expect(screen.getByLabelText('E-mailadres')).toBeInTheDocument()
  })

  it('carries the Varsity wordmark on the crimson footer', () => {
    render(<SiteFooter nav={MAIN_NAV} />)
    const img = screen.getByRole('img', { name: '7ENO' })
    expect(decodeURIComponent(img.getAttribute('src') ?? '')).toContain('/brand/7eno-wordmark-varsity.png')
  })

  it('links the social profiles as icon buttons with a name', () => {
    render(<SiteFooter nav={MAIN_NAV} />)
    const instagram = screen.getByRole('link', { name: '7ENO op Instagram' })
    expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/7enobyabraent/')
    expect(instagram).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('link', { name: '7ENO op TikTok' })).toHaveAttribute('href', 'https://www.tiktok.com/@7enobyabraentertainment')
  })
})
