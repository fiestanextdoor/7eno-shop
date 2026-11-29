import { render, screen, within } from '@testing-library/react'
import NotFound from './not-found'

describe('404', () => {
  it('shows a big 404, one sentence and the way back', () => {
    jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-10-14T10:00:00Z'))
    const { container } = render(<NotFound />)
    expect(container.querySelector('main')).toHaveAttribute('lang', 'nl')
    expect(screen.getByRole('heading', { level: 1, name: '404' })).toBeInTheDocument()
    expect(screen.getByText('Deze pagina bestaat niet.')).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Verder naar' })
    // Olympian and the archive are deliberately left out.
    expect(within(nav).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/collections/olympn-sport',
      '/shop',
    ])
    jest.restoreAllMocks()
  })
})
