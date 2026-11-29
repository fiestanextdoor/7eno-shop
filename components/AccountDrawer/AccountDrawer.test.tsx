import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AccountDrawer from './AccountDrawer'

const mockRefresh = jest.fn()
const mockGetUser = jest.fn()
const mockSignIn = jest.fn()
const mockSignOut = jest.fn()

// jest.mock takes relative paths: SWC rewrites '@/' in imports only.
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), refresh: mockRefresh }),
  usePathname: () => '/shop',
}))
jest.mock('../../lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: jest.fn() } } }),
      signInWithPassword: mockSignIn,
      signOut: mockSignOut,
    },
  }),
}))
jest.mock('../GoogleSignIn/GoogleSignIn', () => ({ __esModule: true, default: () => null }))

function signedOut() {
  mockGetUser.mockResolvedValue({ data: { user: null } })
}

function signedIn(email = 'klant@voorbeeld.nl') {
  mockGetUser.mockResolvedValue({ data: { user: { email } } })
}

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText('E-mailadres'), { target: { value: 'klant@voorbeeld.nl' } })
  fireEvent.change(screen.getByLabelText('Wachtwoord'), { target: { value: 'geheim123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Inloggen' }))
}

beforeEach(() => {
  jest.clearAllMocks()
  signedOut()
  mockSignIn.mockResolvedValue({ error: null })
  mockSignOut.mockResolvedValue({ error: null })
})

describe('AccountDrawer signed out', () => {
  it('shows the sign-in form and a link to register', async () => {
    render(<AccountDrawer open onClose={jest.fn()} />)
    await waitFor(() => expect(mockGetUser).toHaveBeenCalled())
    expect(screen.getByRole('dialog', { name: 'Inloggen' })).toBeInTheDocument()
    expect(screen.getByLabelText('E-mailadres')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Wachtwoord')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Inloggen' })).toHaveAttribute('type', 'submit')
    expect(screen.getByRole('link', { name: 'Registreren' })).toHaveAttribute('href', '/account/register')
  })

  it('shows an error when signing in fails', async () => {
    mockSignIn.mockResolvedValue({ error: { message: 'Invalid login credentials' } })
    render(<AccountDrawer open onClose={jest.fn()} />)
    fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Het e-mailadres of wachtwoord klopt niet.')
    expect(mockSignIn).toHaveBeenCalledWith({ email: 'klant@voorbeeld.nl', password: 'geheim123' })
    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('refreshes the route and clears the password after signing in', async () => {
    render(<AccountDrawer open onClose={jest.fn()} />)
    fillAndSubmit()
    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByLabelText('Wachtwoord')).toHaveValue('')
  })

  it('is inert while closed', () => {
    render(<AccountDrawer open={false} onClose={jest.fn()} />)
    expect(document.getElementById('account-drawer')?.parentElement).toHaveAttribute('inert')
  })
})

describe('AccountDrawer signed in', () => {
  it('shows the address, the account links and a sign-out button', async () => {
    signedIn()
    render(<AccountDrawer open onClose={jest.fn()} />)
    expect(await screen.findByText('klant@voorbeeld.nl')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Mijn account' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bestellingen' })).toHaveAttribute('href', '/account/orders')
    expect(screen.getByRole('link', { name: 'Gegevens' })).toHaveAttribute('href', '/account/profile')
    expect(screen.getByRole('button', { name: 'Uitloggen' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Wachtwoord')).toBeNull()
  })

  it('signs out, closes the panel and refreshes the route', async () => {
    signedIn()
    const onClose = jest.fn()
    render(<AccountDrawer open onClose={onClose} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Uitloggen' }))
    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1))
    expect(mockSignOut).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
