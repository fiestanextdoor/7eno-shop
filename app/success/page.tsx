'use client'

import { Suspense, useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { buttonClasses } from '@/components/ui/Button/Button'
import { useCartStore } from '@/store/cart'
import styles from './success.module.css'

function SuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const clearCart = useCartStore((s) => s.clearCart)

  useEffect(() => {
    clearCart()
  }, [clearCart])

  return (
    <div className={styles.inner}>
      <p className={styles.label}>Bestelling bevestigd</p>
      <h1 className={styles.title}>Bedankt</h1>
      <p className={styles.body}>
        Je bestelling is geplaatst en de bevestigingsmail is onderweg. Elk stuk wordt op bestelling gemaakt en wordt
        daarom binnen 5 tot 10 werkdagen verzonden.
      </p>
      {sessionId && (
        <p className={styles.ref}>
          <span className={styles.refLabel}>Bestelreferentie</span> <span>{sessionId.slice(-12)}</span>
        </p>
      )}
      <div className={styles.actions}>
        <Link href="/shop" className={buttonClasses('primary', 'lg')}>
          Verder winkelen
        </Link>
        <Link href="/account/orders" className={styles.textLink}>
          Bekijk je bestellingen
        </Link>
      </div>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <main className={styles.page} lang="nl">
      <Suspense fallback={null}>
        <SuccessContent />
      </Suspense>
    </main>
  )
}
