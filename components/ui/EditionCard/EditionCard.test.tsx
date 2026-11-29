import { render, screen } from '@testing-library/react'
import EditionCard from './EditionCard'
import { getDrop, toDropView, type Drop } from '@/lib/drops'

const sport = getDrop('olympn-sport') as Drop
const olympian = getDrop('olympian') as Drop
const BEFORE = Date.parse('2026-10-14T10:00:00Z')

describe('EditionCard', () => {
  it('shows edition, title, release window and status, linking to the collection', () => {
    render(<EditionCard drop={toDropView(sport, BEFORE)} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/collections/olympn-sport')
    expect(screen.getByText('Editie 02')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'OLYMPN Sport' })).toBeInTheDocument()
    expect(screen.getByText('Vanaf 1 november 2026 om 12:00 CET')).toBeInTheDocument()
    expect(screen.getByText('Binnenkort')).toBeInTheDocument()
  })

  it('shows a released edition as live', () => {
    render(<EditionCard drop={toDropView(olympian, BEFORE)} />)
    expect(screen.getByText('Uitgebracht op 19 juni 2026')).toBeInTheDocument()
    expect(screen.getByText('Nu verkrijgbaar')).toBeInTheDocument()
  })

  it('shows a closed edition with its closed label', () => {
    const closed = { ...toDropView(olympian, BEFORE), status: 'closed' as const }
    render(<EditionCard drop={closed} />)
    expect(screen.getByText('Uitgebracht op 19 juni 2026, nu gesloten')).toBeInTheDocument()
    expect(screen.getByText('Gesloten')).toBeInTheDocument()
    expect(screen.queryByText('Nu verkrijgbaar')).toBeNull()
  })

  it('shows a strip of four images from the line-up', () => {
    const { container } = render(<EditionCard drop={toDropView(sport, BEFORE)} />)
    expect(container.querySelectorAll('img')).toHaveLength(4)
  })
})
