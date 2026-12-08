import { createElement } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import SiteHeader from './SiteHeader'
import { MAIN_NAV } from '@/lib/nav'

jest.mock('../../AccountButton/AccountButton', () => ({
  __esModule: true,
  default: ({ onOpen }: { onOpen(): void }) => createElement('button', { type: 'button', onClick: onOpen }, 'Account'),
}))

function renderHeader(overrides: Partial<Parameters<typeof SiteHeader>[0]> = {}) {
  const props = {
    nav: MAIN_NAV,
    cartCount: 0,
    currentPath: '/',
    menuOpen: false,
    onMenuOpen: jest.fn(),
    onCartOpen: jest.fn(),
    onAccountOpen: jest.fn(),
    ...overrides,
  }
  render(<SiteHeader {...props} />)
  return props
}

describe('SiteHeader', () => {
  it('links every main destination', () => {
    renderHeader()
    const nav = screen.getByRole('navigation', { name: 'Hoofdmenu' })
    for (const item of MAIN_NAV) {
      expect(nav.querySelector(`a[href="${item.href}"]`)).toHaveTextContent(item.label)
    }
  })

  it('marks the current section with aria-current', () => {
    renderHeader({ currentPath: '/about' })
    expect(screen.getByRole('link', { name: 'Over 7ENO' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Shop' })).not.toHaveAttribute('aria-current')
  })

  it('shows the cart count and announces it in the button name', () => {
    const props = renderHeader({ cartCount: 3 })
    const cart = screen.getByRole('button', { name: 'Open winkelwagen, 3 artikelen' })
    expect(cart).toHaveTextContent('3')
    fireEvent.click(cart)
    expect(props.onCartOpen).toHaveBeenCalledTimes(1)
  })

  it('hides the count for an empty cart', () => {
    renderHeader({ cartCount: 0 })
    expect(screen.getByRole('button', { name: 'Open winkelwagen' }).querySelector('span')).toBeNull()
  })

  it('uses the singular for one item', () => {
    renderHeader({ cartCount: 1 })
    expect(screen.getByRole('button', { name: 'Open winkelwagen, 1 artikel' })).toBeInTheDocument()
  })

  it('opens the mobile menu and reports its state', () => {
    const props = renderHeader({ menuOpen: false })
    const menu = screen.getByRole('button', { name: 'Menu openen' })
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    expect(menu).toHaveAttribute('aria-controls', 'mobile-nav')
    fireEvent.click(menu)
    expect(props.onMenuOpen).toHaveBeenCalledTimes(1)
  })

  it('opens the account panel from the account button', () => {
    const props = renderHeader()
    fireEvent.click(screen.getByRole('button', { name: 'Account' }))
    expect(props.onAccountOpen).toHaveBeenCalledTimes(1)
  })

  it('shows the Varsity wordmark as the home link', () => {
    renderHeader()
    const img = screen.getByRole('link', { name: '7ENO, naar de homepage' }).querySelector('img') as HTMLImageElement
    expect(decodeURIComponent(img.getAttribute('src') ?? '')).toContain('/brand/7eno-wordmark-varsity.png')
  })
})
