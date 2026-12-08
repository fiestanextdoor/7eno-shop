'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import GoogleSignIn from '@/components/GoogleSignIn/GoogleSignIn'
import { buttonClasses } from '@/components/ui/Button/Button'
import styles from './login.module.css'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') ?? '/account/dashboard'
  const errorParam = searchParams.get('error')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(
    errorParam === 'auth_failed' ? 'Inloggen is niet gelukt. Probeer het opnieuw.' : null
  )

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) {
      setError('Het e-mailadres of wachtwoord klopt niet.')
      setLoading(false)
      return
    }
    router.push(redirect)
    router.refresh()
  }

  return (
    <div className={styles.page} lang="nl">
      <div className={styles.card}>
        <p className={styles.brand}>7ENO</p>
        <h1 className={styles.title}>Inloggen</h1>

        <GoogleSignIn
          redirectTo={redirect}
          text="signin_with"
          fallbackLabel="Verder met Google"
          fallbackClassName={styles.googleBtn}
          onError={setError}
        />

        <div className={styles.divider}><span>of</span></div>

        <form onSubmit={handleLogin} className={styles.form}>
          <label htmlFor="login-email" className={styles.fieldLabel}>E-mailadres</label>
          <input
            id="login-email"
            type="email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="jij@voorbeeld.nl"
          />

          <label htmlFor="login-password" className={styles.fieldLabel}>Wachtwoord</label>
          <input
            id="login-password"
            type="password"
            className={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="••••••••"
          />

          {error && <p className={styles.error} role="alert">{error}</p>}

          <button type="submit" className={`${buttonClasses('primary', 'lg')} ${styles.submitBtn}`} disabled={loading}>
            {loading ? 'Bezig...' : 'Inloggen'}
          </button>
        </form>

        <p className={styles.switchLink}>
          Nog geen account?{' '}
          <Link href="/account/register">Registreren</Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
