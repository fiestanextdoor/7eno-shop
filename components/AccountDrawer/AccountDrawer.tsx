'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import GoogleSignIn from '@/components/GoogleSignIn/GoogleSignIn'
import Button, { buttonClasses } from '@/components/ui/Button/Button'
import Drawer from '@/components/ui/Drawer/Drawer'
import { useAccountUser } from '@/hooks/useAccountUser'
import { createClient } from '@/lib/supabase/client'
import styles from './AccountDrawer.module.css'

export interface AccountDrawerProps {
  open: boolean
  onClose(): void
  /** Which form to open on; a page can ask for registering straight away. */
  startOn?: 'login' | 'register'
}

/** What the panel shows while nobody is signed in. */
type Mode = 'login' | 'register' | 'confirm'

const MIN_PASSWORD = 8

/**
 * The account as a side panel: signing in or registering when nobody is
 * signed in, the account itself when somebody is. The login and register
 * pages stay for redirects from protected routes and mail links.
 */
export default function AccountDrawer({ open, onClose, startOn = 'login' }: AccountDrawerProps) {
  const router = useRouter()
  const pathname = usePathname()
  const user = useAccountUser()
  const [mode, setMode] = useState<Mode>(startOn)
  // Opened again on the other form: follow it. Set during render, so there is no flash of the old one.
  const [startedOn, setStartedOn] = useState(startOn)
  if (startedOn !== startOn) {
    setStartedOn(startOn)
    setMode(startOn)
  }
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // The Google script loads on first open, not on every page. Once shown the
  // button stays, so the form does not jump while the panel slides shut.
  const [seen, setSeen] = useState(false)
  if (open && !seen) setSeen(true)

  function show(next: Mode) {
    setMode(next)
    setError(null)
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const { error: authError } = await createClient().auth.signInWithPassword({ email, password })
    setBusy(false)
    if (authError) {
      setError('Het e-mailadres of wachtwoord klopt niet.')
      return
    }
    setPassword('')
    router.refresh()
  }

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password.length < MIN_PASSWORD) {
      setError(`Kies een wachtwoord van minstens ${MIN_PASSWORD} tekens.`)
      return
    }
    setBusy(true)
    setError(null)
    const { error: authError } = await createClient().auth.signUp({
      email,
      password,
      options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    setBusy(false)
    if (authError) {
      setError('Registreren lukte niet. Controleer je gegevens en probeer het opnieuw.')
      return
    }
    setPassword('')
    setMode('confirm')
  }

  async function signOut() {
    await createClient().auth.signOut()
    onClose()
    router.refresh()
  }

  const title = user ? 'Mijn account' : mode === 'login' ? 'Inloggen' : mode === 'register' ? 'Account aanmaken' : 'Bevestig je e-mailadres'

  return (
    <Drawer open={open} onClose={onClose} side="right" title={title} id="account-drawer" closeLabel="Sluiten">
      {user ? (
        <div className={styles.stack}>
          <p className={styles.who} role="status">
            Ingelogd als <strong>{user}</strong>
          </p>
          <ul className={styles.links}>
            <li><Link href="/account/orders" className={styles.link} onClick={onClose}>Bestellingen</Link></li>
            <li><Link href="/account/profile" className={styles.link} onClick={onClose}>Gegevens</Link></li>
          </ul>
          <Button type="button" variant="ghost" onClick={signOut}>Uitloggen</Button>
        </div>
      ) : mode === 'confirm' ? (
        <div className={styles.stack}>
          <p className={styles.who} role="status">
            We hebben een bevestigingslink gestuurd naar <strong>{email}</strong>. Klik op de link om je account te activeren.
          </p>
          <Button type="button" variant="ghost" onClick={() => show('login')}>Naar inloggen</Button>
        </div>
      ) : (
        <div className={styles.stack}>
          {seen && (
            <GoogleSignIn
              redirectTo={pathname}
              text={mode === 'login' ? 'signin_with' : 'signup_with'}
              fallbackLabel="Verder met Google"
              fallbackClassName={`${buttonClasses('ghost')} ${styles.wide}`}
              onError={setError}
            />
          )}
          <p className={styles.or}>of met je e-mailadres</p>
          <form className={styles.form} onSubmit={mode === 'login' ? signIn : register}>
            {mode === 'register' && (
              <>
                <label htmlFor="account-name" className={styles.label}>Naam</label>
                <input
                  id="account-name"
                  type="text"
                  className={styles.input}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </>
            )}
            <label htmlFor="account-email" className={styles.label}>E-mailadres</label>
            <input
              id="account-email"
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'account-error' : undefined}
            />
            <label htmlFor="account-password" className={styles.label}>Wachtwoord</label>
            <input
              id="account-password"
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'register' ? MIN_PASSWORD : undefined}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              aria-invalid={error ? true : undefined}
              aria-describedby={[mode === 'register' && 'account-password-hint', error && 'account-error'].filter(Boolean).join(' ') || undefined}
            />
            {mode === 'register' && <p id="account-password-hint" className={styles.hint}>Minstens {MIN_PASSWORD} tekens.</p>}
            {error && <p id="account-error" className={styles.error} role="alert">{error}</p>}
            <Button type="submit" loading={busy}>{mode === 'login' ? 'Inloggen' : 'Account aanmaken'}</Button>
          </form>
          <p className={styles.switch}>
            {mode === 'login' ? 'Nog geen account?' : 'Al een account?'}{' '}
            <button type="button" className={styles.switchButton} onClick={() => show(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Registreren' : 'Inloggen'}
            </button>
          </p>
        </div>
      )}
    </Drawer>
  )
}
