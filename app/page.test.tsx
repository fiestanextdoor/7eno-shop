import { act, fireEvent, render, screen, within } from '@testing-library/react'
import HomePage from './page'

describe('home', () => {
  it('opens with the wordmark as the heading, the model, and only two buttons', () => {
    const { container } = render(<HomePage />)
    expect(screen.getByRole('heading', { level: 1, name: '7ENO' })).toBeInTheDocument()
    const hero = screen.getByRole('region', { name: 'Editie 02, OLYMPN Sport' })
    expect(within(hero).getByRole('img', { name: 'Model in de OLYMPN Sport Relaxed hoodie in Dune' })).toBeInTheDocument()
    expect(within(hero).getByRole('link', { name: 'Shop de drop' })).toHaveAttribute('href', '/collections/olympn-sport')
    expect(within(hero).getByRole('link', { name: 'Het verhaal' })).toHaveAttribute('href', '#drop')
    expect(hero.querySelectorAll('p')).toHaveLength(0)
    expect(container.querySelectorAll('video')).toHaveLength(0)
  })

  it('states the four promises with the amounts from the shipping rules', () => {
    render(<HomePage />)
    const usps = screen.getByRole('region', { name: 'Onze beloftes' })
    expect(within(usps).getAllByRole('listitem')).toHaveLength(4)
    expect(usps).toHaveTextContent('Gratis verzending vanaf €75')
  })

  it('is the new pieces: the turntable with the first product, its name, the counter and "Bekijk product" to the waitlist', () => {
    const { container } = render(<HomePage />)
    const shop = container.querySelector<HTMLElement>('#shop')!
    // The section keeps its name for screen readers only; the giant product name is the visible title.
    const title = within(shop).getByRole('heading', { level: 2, name: 'Kies je fit' })
    expect(shop).toHaveAccessibleName('Kies je fit')
    expect(title.className).toMatch(/srOnly/)
    expect(within(shop).getAllByText('Kies je fit')).toEqual([title])
    expect(shop).not.toHaveTextContent('Nieuw · binnenkort')
    expect(shop).not.toHaveTextContent(/hoodie/i)
    expect(within(shop).getByRole('heading', { level: 3, name: 'Fallen Angels Tee' })).toBeInTheDocument()
    expect(within(shop).getByRole('img', { name: 'Fallen Angels Tee, voorkant' })).toHaveAttribute('src', '/products/fallen-angels-tee/spin/000.webp')
    expect(within(shop).getByText('Binnenkort beschikbaar')).toBeInTheDocument()
    expect(within(shop).getByText('01 / 02')).toBeInTheDocument()
    expect(within(shop).getByRole('link', { name: 'Bekijk product' })).toHaveAttribute('href', '#wachtlijst')
    expect(within(shop).getByText('Paradise Lost').tagName).toBe('I')
    expect(container.querySelector('#wachtlijst')).toHaveAccessibleName('Betreed de Olympus')
    expect(within(shop).getByRole('group', { name: /Fallen Angels Tee\. Sleep of gebruik de pijltjestoetsen/ })).toHaveAttribute('tabindex', '0')
    expect(shop).not.toHaveTextContent('€')
  })

  it('swaps to the sporttas and back with the buttons, and says so in a polite live region', () => {
    const { container } = render(<HomePage />)
    const shop = container.querySelector<HTMLElement>('#shop')!
    act(() => fireEvent.click(within(shop).getByRole('button', { name: 'Volgend product' })))
    expect(within(shop).getByRole('heading', { level: 3, name: 'Sporttas' })).toBeInTheDocument()
    expect(within(shop).getByText('02 / 02')).toBeInTheDocument()
    expect(within(shop).getByText('Sporttas, 2 van 2')).toHaveAttribute('aria-live', 'polite')
    act(() => fireEvent.click(within(shop).getByRole('button', { name: 'Vorig product' })))
    expect(within(shop).getByRole('heading', { level: 3, name: 'Fallen Angels Tee' })).toBeInTheDocument()
    expect(within(shop).getByText('01 / 02')).toBeInTheDocument()
  })

  it('tells the campaign and the myth, each with the way back to the shop or its three senses', () => {
    const { container } = render(<HomePage />)
    const drop = container.querySelector<HTMLElement>('#drop')!
    expect(within(drop).getByRole('heading', { level: 2 })).toHaveTextContent('DivineAuthority.')
    expect(within(drop).getByRole('link', { name: 'Shop de drop' })).toHaveAttribute('href', '/collections/olympn-sport')
    expect(within(drop).getByRole('img', { name: 'OLYMPN' })).toBeInTheDocument()
    expect(drop).not.toHaveTextContent(/nog te maken/i)
    const myth = container.querySelector<HTMLElement>('#mythe')!
    expect(within(myth).getByRole('heading', { level: 2, name: 'De mythe achter 7ENO' })).toBeInTheDocument()
    expect(within(myth).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['De bliksem', 'De olijfkrans', 'De Olympus'])
    expect(within(myth).getByRole('link', { name: 'Over 7ENO' })).toHaveAttribute('href', '/about')
    expect(myth).toHaveTextContent('Bij ons is dat 7ONE')
  })

  it('shows the picture of the sense you pick, by click or arrow key, and says which', () => {
    const { container } = render(<HomePage />)
    const myth = container.querySelector<HTMLElement>('#mythe')!
    const [bolt, wreath, olympus] = within(myth).getAllByRole('button')
    expect(bolt).toHaveAttribute('aria-current', 'true')
    act(() => fireEvent.click(wreath))
    expect(wreath).toHaveAttribute('aria-current', 'true')
    expect(bolt).toHaveAttribute('aria-current', 'false')
    expect(myth).toHaveAttribute('data-sense', '2')
    expect(within(myth).getByText('Betekenis 2, De olijfkrans')).toHaveAttribute('aria-live', 'polite')
    act(() => fireEvent.keyDown(wreath, { key: 'ArrowDown' }))
    expect(olympus).toHaveAttribute('aria-current', 'true')
    expect(olympus).toHaveFocus()
    act(() => fireEvent.keyDown(olympus, { key: 'ArrowDown' }))
    expect(bolt).toHaveAttribute('aria-current', 'true')
  })

  it('signs members up through the waitlist form', () => {
    render(<HomePage />)
    const members = screen.getByRole('region', { name: 'Betreed de Olympus' })
    expect(members).toHaveTextContent('Word 7ONE. Schrijf je in en hoor als eerste wanneer een nieuwe drop live gaat.')
    expect(within(members).getByLabelText('E-mailadres')).toHaveAttribute('type', 'email')
    expect(within(members).getByRole('button', { name: 'Inschrijven' })).toBeInTheDocument()
  })
})
