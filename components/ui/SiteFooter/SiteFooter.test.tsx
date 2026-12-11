import { render, screen, within } from '@testing-library/react'
import SiteFooter from './SiteFooter'

describe('SiteFooter', () => {
  it('sends both hoodies to the drop page, and keeps the archive', () => {
    render(<SiteFooter />)
    const shop = screen.getByRole('navigation', { name: 'Shop' })
    expect(within(shop).getByRole('link', { name: 'Oversized hoodie' })).toHaveAttribute('href', '/collections/olympn-sport')
    expect(within(shop).getByRole('link', { name: 'Relaxed hoodie' })).toHaveAttribute('href', '/collections/olympn-sport')
    expect(within(shop).getByRole('link', { name: 'Archief' })).toHaveAttribute('href', '/archive')
  })

  it('links help, contact and the legal pages', () => {
    render(<SiteFooter />)
    const help = screen.getByRole('navigation', { name: 'Hulp' })
    expect(within(help).getByRole('link', { name: 'Maattabel' })).toHaveAttribute('href', '/size-guide')
    expect(within(help).getByRole('link', { name: 'Veelgestelde vragen' })).toHaveAttribute('href', '/faq')
    expect(within(help).getByRole('link', { name: 'Retourneren' })).toHaveAttribute('href', '/returns')
    expect(within(help).getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact')
    expect(screen.getByRole('link', { name: 'Algemene voorwaarden' })).toHaveAttribute('href', '/terms')
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy')
  })

  it('says whose label it is, with the copyright line and no KvK number', () => {
    render(<SiteFooter />)
    expect(screen.getByText('7ENO (Zeno) is het kledinglabel van Abra Entertainment. Daalakkersweg 2, Eindhoven.')).toBeInTheDocument()
    expect(screen.getByText('© 2026 7ENO')).toBeInTheDocument()
    expect(screen.queryByText(/KvK/)).toBeNull()
  })

  it('opens with the headword ZENO as decoration, on the header\'s light ground', () => {
    const { container } = render(<SiteFooter />)
    const word = container.querySelector('footer > div > p[aria-hidden="true"]')
    expect(word).toHaveTextContent('ENO')
    expect(word?.querySelector('svg')).not.toBeNull()
    expect(container.querySelector('footer')).not.toHaveAttribute('data-ground')
  })

  it('has no sign-up form of its own: the members band on the home page is the one', () => {
    const { container } = render(<SiteFooter />)
    expect(container.querySelector('form')).toBeNull()
  })

  it('links the social profiles by name', () => {
    render(<SiteFooter />)
    const follow = screen.getByRole('navigation', { name: 'Volg ons' })
    const instagram = within(follow).getByRole('link', { name: 'Instagram' })
    expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/7enobyabraent/')
    expect(instagram).toHaveAttribute('rel', 'noopener noreferrer')
    expect(within(follow).getByRole('link', { name: 'TikTok' })).toHaveAttribute('href', 'https://www.tiktok.com/@7enobyabraentertainment')
  })
})
