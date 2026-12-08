'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import GoogleSignIn from '@/components/GoogleSignIn/GoogleSignIn'
import { buttonClasses } from '@/components/ui/Button/Button'
import styles from '../login/login.module.css'

export default function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) {
      setError('Je wachtwoord moet minimaal 8 tekens hebben.')
      return
    }
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }
    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className={styles.page} lang="nl">
        <div className={styles.card}>
          <p className={styles.brand}>7ENO</p>
          <h1 className={styles.title}>Bevestig je e-mailadres</h1>
          <p className={styles.note}>
            We hebben een bevestigingslink gestuurd naar <strong>{email}</strong>. Klik op de link om je account te activeren.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page} lang="nl">
      <div className={styles.card}>
        <p className={styles.brand}>7ENO</p>
        <h1 className={styles.title}>Account aanmaken</h1>

        <GoogleSignIn
          redirectTo="/account/dashboard"
          text="signup_with"
          fallbackLabel="Verder met Google"
          fallbackClassName={styles.googleBtn}
          onError={setError}
        />

        <div className={styles.divider}><span>of</span></div>

        <form onSubmit={handleRegister} className={styles.form}>
          <label htmlFor="register-name" className={styles.fieldLabel}>Naam</label>
          <input
            id="register-name"
            type="text"
            className={styles.input}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            autoComplete="name"
            placeholder="Jan Jansen"
          />

          <label htmlFor="register-email" className={styles.fieldLabel}>E-mailadres</label>
          <input
            id="register-email"
            type="email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="jij@voorbeeld.nl"
          />

          <label htmlFor="register-password" className={styles.fieldLabel}>Wachtwoord</label>
          <input
            id="register-password"
            type="password"
            className={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            placeholder="Minimaal 8 tekens"
          />

          {error && <p className={styles.error} role="alert">{error}</p>}

          <button type="submit" className={`${buttonClasses('primary', 'lg')} ${styles.submitBtn}`} disabled={loading}>
            {loading ? 'Bezig...' : 'Account aanmaken'}
          </button>
        </form>

        <p className={styles.switchLink}>
          Al een account?{' '}
          <Link href="/account/login">Inloggen</Link>
        </p>
      </div>
    </div>
  )
}
