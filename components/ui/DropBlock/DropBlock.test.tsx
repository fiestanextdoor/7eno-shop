import { render, screen } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import DropBlock from './DropBlock'
import { getDrop, toDropView, type Drop } from '@/lib/drops'

jest.mock('next/navigation', () => ({ useRouter: jest.fn() }))

const sport = getDrop('olympn-sport') as Drop
const olympian = getDrop('olympian') as Drop
const BEFORE = Date.parse('2026-10-14T10:00:00Z')
const AFTER = Date.parse('2026-11-02T10:00:00Z')

beforeEach(() => {
  jest.mocked(useRouter).mockReturnValue({ refresh: jest.fn() } as unknown as ReturnType<typeof useRouter>)
})

describe('DropBlock', () => {
  it('shows edition, title, countdown and waitlist before the release', () => {
    render(<DropBlock drop={toDropView(sport, BEFORE)} now={BEFORE} />)
    expect(screen.getByText('Editie 02')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'OLYMPN Sport' })).toBeInTheDocument()
    expect(screen.getByText('1 november 2026 om 12:00 CET')).toBeInTheDocument()
    expect(screen.getByLabelText('Mail mij als de drop opent')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Bekijk de drop' })).toBeNull()
  })

  it('shows Live now and a link to the drop once it is out', () => {
    render(<DropBlock drop={toDropView(sport, AFTER)} now={AFTER} />)
    expect(screen.getByText('Nu verkrijgbaar')).toBeInTheDocument()
    expect(screen.getByText('Nieuw')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bekijk de drop' })).toHaveAttribute('href', '/collections/olympn-sport')
  })

  it('drops the New in badge once the drop is older than 30 days', () => {
    render(<DropBlock drop={toDropView(olympian, AFTER)} now={AFTER} />)
    expect(screen.getByText('Nu verkrijgbaar')).toBeInTheDocument()
    expect(screen.queryByText('Nieuw')).toBeNull()
  })

  it('can be the page heading with the intro and without the self-link', () => {
    render(<DropBlock drop={toDropView(olympian, AFTER)} now={AFTER} as="h1" withIntro withLink={false} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Olympian' })).toBeInTheDocument()
    expect(screen.getByText(olympian.intro)).toBeInTheDocument()
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('carries the tone for the stylesheet', () => {
    const { container } = render(<DropBlock drop={toDropView(sport, BEFORE)} now={BEFORE} />)
    expect(container.querySelector('section')).toHaveAttribute('data-tone', 'dark')
  })

  it('says a closed edition is closed', () => {
    const closed: Drop = { ...olympian, window: { startsAt: olympian.window.startsAt, endsAt: '2026-09-01T00:00:00+02:00' } }
    render(<DropBlock drop={toDropView(closed, AFTER)} now={AFTER} />)
    expect(screen.getByText('Uitgebracht op 19 juni 2026. Deze editie is gesloten.')).toBeInTheDocument()
  })
})
