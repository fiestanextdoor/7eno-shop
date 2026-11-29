'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import GoogleSignIn from '@/components/GoogleSignIn/GoogleSignIn'
import Button from '@/components/ui/Button/Button'
import Drawer from '@/components/ui/Drawer/Drawer'
import { useAccountUser } from '@/hooks/useAccountUser'
import { createClient } from '@/lib/supabase/client'
import styles from './AccountDrawer.module.css'

export interface AccountDrawerProps {
  open: boolean
  onClose(): void
}

/**
 * The account as a side panel: signing in when nobody is signed in, the
 * account itself when somebody is. The login page stays for redirects from
 * protected routes.
 */
export default function AccountDrawer({ open, onClose }: AccountDrawerProps) {
  const router = useRouter()
  const pathname = usePathname()
  const user = useAccountUser()
  // The Google script loads on first open, not on every page. Once shown the
  // button stays, so the form does not jump while the panel slides shut.
  const [seen, setSeen] = useState(false)
  if (open && !seen) setSeen(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  async function signOut() {
    await createClient().auth.signOut()
    onClose()
    router.refresh()
  }

  return (
    <Drawer open={open} onClose={onClose} side="right" title={user ? 'Mijn account' : 'Inloggen'} id="account-drawer" closeLabel="Sluiten">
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
      ) : (
        <div className={styles.stack}>
          {seen && (
            <GoogleSignIn
              redirectTo={pathname}
              text="signin_with"
              fallbackLabel="Verder met Google"
              fallbackClassName={styles.google}
              onError={setError}
            />
          )}
          <p className={styles.or}>of met je e-mailadres</p>
          <form className={styles.form} onSubmit={signIn}>
            <label htmlFor="account-email" className={styles.label}>E-mailadres</label>
            <input
              id="account-email"
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <label htmlFor="account-password" className={styles.label}>Wachtwoord</label>
            <input
              id="account-password"
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            {error && <p className={styles.error} role="alert">{error}</p>}
            <Button type="submit" loading={busy}>Inloggen</Button>
          </form>
          <p className={styles.register}>
            Nog geen account? <Link href="/account/register" className={styles.link} onClick={onClose}>Registreren</Link>
          </p>
        </div>
      )}
    </Drawer>
  )
}
