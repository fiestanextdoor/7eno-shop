'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { buttonClasses } from '@/components/ui/Button/Button'
import styles from './CookieBanner.module.css'

const STORAGE_KEY = '7eno_cookie_consent'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true)
    }
  }, [])

  function accept() {
    localStorage.setItem(STORAGE_KEY, 'accepted')
    setVisible(false)
  }

  function decline() {
    localStorage.setItem(STORAGE_KEY, 'declined')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className={styles.banner} role="region" aria-labelledby="cookie-title" lang="nl" data-cookie-banner>
      <p id="cookie-title" className={styles.title}>Cookies</p>
      <p className={styles.text}>
        Alleen functionele cookies, zodat je winkelwagen werkt.{' '}
        <Link href="/privacy" className={styles.policyLink}>Privacy</Link>
      </p>
      <div className={styles.actions}>
        <button type="button" onClick={decline} className={buttonClasses('ghost')}>Weigeren</button>
        <button type="button" onClick={accept} className={buttonClasses('primary')}>Akkoord</button>
      </div>
    </div>
  )
}
