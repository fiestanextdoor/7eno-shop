import { render, screen } from '@testing-library/react'
import Badge from './Badge'

describe('Badge', () => {
  it.each([
    ['new', 'Nieuw'],
    ['coming', 'Binnenkort'],
    ['sold-out', 'Uitverkocht'],
  ] as const)('renders the %s badge with its fixed label', (kind, label) => {
    render(<Badge kind={kind} />)
    const badge = screen.getByText(label)
    expect(badge).toHaveAttribute('data-kind', kind)
    expect(badge).toHaveClass('badge', kind)
  })

  it('renders an edition badge with the given text', () => {
    render(<Badge kind="edition">Editie 02</Badge>)
    expect(screen.getByText('Editie 02')).toHaveAttribute('data-kind', 'edition')
  })

  it('lets a caller override the fixed label', () => {
    render(<Badge kind="coming">Vanaf 1 november</Badge>)
    expect(screen.getByText('Vanaf 1 november')).toBeInTheDocument()
    expect(screen.queryByText('Binnenkort')).toBeNull()
  })
})
