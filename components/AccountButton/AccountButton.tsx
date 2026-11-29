'use client'

import { useAccountUser } from '@/hooks/useAccountUser'
import styles from './AccountButton.module.css'

/** The account icon in the header. It opens the account panel; signing in has no page of its own. */
export default function AccountButton({ onOpen, expanded = false }: { onOpen(): void; expanded?: boolean }) {
  const loggedIn = useAccountUser() !== null

  return (
    <button type="button" className={styles.btn} onClick={onOpen} aria-haspopup="dialog" aria-expanded={expanded} aria-controls="account-drawer" aria-label={loggedIn ? 'Mijn account' : 'Inloggen'}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
      {loggedIn && <span className={styles.dot} aria-hidden="true" />}
    </button>
  )
}
