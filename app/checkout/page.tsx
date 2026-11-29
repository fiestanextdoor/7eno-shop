'use client'

import { useEffect, useId, useState } from 'react'
import Link from 'next/link'
import Button from '@/components/ui/Button/Button'
import { useCartTotals } from '@/hooks/useCartTotals'
import { useCheckout, type AddressForm } from '@/hooks/useCheckout'
import { formatEuro } from '@/lib/money'
import { ALLOWED_COUNTRIES, COUNTRY_NAMES, FLAT_SHIPPING_RATE, FREE_SHIPPING_THRESHOLD } from '@/lib/shipping'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/store/cart'
import OrderSummary from './OrderSummary'
import styles from './checkout.module.css'

const ADDRESS_FIELDS: { key: keyof AddressForm; label: string; autoComplete: string; half?: boolean }[] = [
  { key: 'name', label: 'Volledige naam', autoComplete: 'name' },
  { key: 'line1', label: 'Adres', autoComplete: 'address-line1' },
  { key: 'line2', label: 'Adresregel 2 (optioneel)', autoComplete: 'address-line2' },
  { key: 'postalCode', label: 'Postcode', autoComplete: 'postal-code', half: true },
  { key: 'city', label: 'Plaats', autoComplete: 'address-level2', half: true },
]

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items)
  const {
    form,
    updateField,
    addressComplete,
    agreed,
    changeAgreed,
    canPay,
    promoInput,
    changePromoInput,
    promo,
    promoMsg,
    promoNeedsLogin,
    promoLoading,
    applyPromo,
    removePromo,
    payLoading,
    payError,
    pay,
  } = useCheckout(items)
  const summaryId = useId()
  const [summaryOpen, setSummaryOpen] = useState(false)

  // Detect auth so only guests are nudged to create an account. null = not
  // resolved yet, so a logged-in customer never sees the notice flash.
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setLoggedIn(!!data.user))
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session?.user)
    })
    return () => subscription.unsubscribe()
  }, [])

  const appliedCode = promo?.code ?? null
  const promoFreeShipping = promo?.freeShipping ?? false
  const hasBundle = items.some((item) => Boolean(item.bundleId))

  // Flat fee, free above the threshold, or waived by a code. The server
  // recomputes all of this; the page only displays it.
  const { subtotal, shippingCost, freeShipping, remainingForFree, promoDiscount: discount, grandTotal } =
    useCartTotals(promo)

  const shippingNote = promoFreeShipping
    ? `✓ Gratis verzending met code ${appliedCode}.`
    : freeShipping
      ? `✓ Je verzending is gratis (bestellingen vanaf €${FREE_SHIPPING_THRESHOLD.toFixed(0)}).`
      : `Verzending kost ${formatEuro(FLAT_SHIPPING_RATE)}. Nog ${formatEuro(remainingForFree)} tot gratis verzending.`

  if (items.length === 0) {
    return (
      <main className={styles.page} lang="nl">
        <div className={styles.emptyState}>
          <p className={styles.empty}>Je winkelwagen is leeg.</p>
          <Link href="/shop" className={styles.textLink}>Naar de shop</Link>
        </div>
      </main>
    )
  }

  return (
    <main className={styles.page} lang="nl">
      <div className={styles.layout}>
        <aside className={styles.summary} aria-label="Je bestelling">
          <button
            type="button"
            className={styles.summaryToggle}
            aria-expanded={summaryOpen}
            aria-controls={summaryId}
            onClick={() => setSummaryOpen((open) => !open)}
          >
            <span>{summaryOpen ? 'Verberg bestelling' : 'Toon bestelling'}</span>
            <span className={styles.summaryToggleTotal}>{formatEuro(grandTotal)}</span>
          </button>
          <div id={summaryId} className={styles.summaryBody} data-open={summaryOpen ? 'true' : 'false'}>
            <h2 className={styles.summaryTitle}>Je bestelling</h2>
            <OrderSummary
              items={items}
              subtotal={subtotal}
              discount={discount}
              appliedCode={appliedCode}
              shippingCost={shippingCost}
              freeShipping={freeShipping}
              shippingNote={shippingNote}
              grandTotal={grandTotal}
            />
          </div>
        </aside>

        <div className={styles.form}>
          <div>
            <h1 className={styles.title}>Afrekenen</h1>
            <p className={styles.count}>
              {items.length} {items.length > 1 ? 'artikelen' : 'artikel'}
            </p>
          </div>

          <div className={styles.notice} role="status">
            <svg className={styles.noticeIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
              <path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className={styles.noticeText}>
              <strong className={styles.noticeTitle}>Voorverkoop</strong>
              Tijdens de voorverkoop kan de verzending tot <strong>5 werkdagen</strong> langer duren dan normaal.
            </p>
          </div>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Verzendadres</h2>
            <div className={styles.fields}>
              {ADDRESS_FIELDS.map((field) => (
                <label key={field.key} className={field.half ? `${styles.field} ${styles.half}` : styles.field}>
                  <span className={styles.fieldLabel}>{field.label}</span>
                  <input
                    className={styles.input}
                    type="text"
                    autoComplete={field.autoComplete}
                    value={form[field.key]}
                    onChange={(e) => updateField(field.key, e.target.value)}
                  />
                </label>
              ))}
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Land</span>
                <select
                  className={styles.input}
                  autoComplete="country"
                  value={form.country}
                  onChange={(e) => updateField('country', e.target.value)}
                >
                  {ALLOWED_COUNTRIES.map((code) => (
                    <option key={code} value={code}>
                      {COUNTRY_NAMES[code]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Kortingscode</h2>
            {hasBundle ? (
              <p className={styles.hint}>Kortingscodes kun je niet combineren met combi-deals.</p>
            ) : appliedCode ? (
              <div className={styles.promoApplied}>
                <span>
                  Code <strong>{appliedCode}</strong> · {promo?.percentOff ?? 0}% korting
                  {promoFreeShipping ? ' · gratis verzending' : ''}
                </span>
                <button type="button" className={styles.textButton} onClick={removePromo}>
                  Verwijderen
                </button>
              </div>
            ) : (
              <div className={styles.promoRow}>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Kortingscode"
                  value={promoInput}
                  onChange={(e) => changePromoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      applyPromo()
                    }
                  }}
                  aria-label="Kortingscode"
                />
                <Button
                  variant="ghost"
                  onClick={applyPromo}
                  disabled={promoLoading || promoInput.trim() === ''}
                >
                  {promoLoading ? '…' : 'Toepassen'}
                </Button>
              </div>
            )}
            {promoMsg && (
              <p className={styles.message} data-type={promoMsg.type} aria-live="polite">
                {promoMsg.text}
                {promoNeedsLogin && (
                  <>
                    {' '}
                    <Link href="/account/login?redirect=/checkout" className={styles.textLink}>
                      Inloggen
                    </Link>
                  </>
                )}
              </p>
            )}
          </section>

          {loggedIn === false && (
            <p className={styles.guest}>
              Je bestelt als gast.{' '}
              <Link href="/account/login?redirect=/checkout" className={styles.textLink}>
                Log in
              </Link>{' '}
              of{' '}
              <Link href="/account/register" className={styles.textLink}>
                maak een account aan
              </Link>{' '}
              om je bestelling te volgen. Je kunt hieronder ook als gast betalen.
            </p>
          )}

          {payError && (
            <p className={styles.error} aria-live="polite">
              {payError}
            </p>
          )}

          <label className={styles.agree}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={agreed}
              onChange={(e) => changeAgreed(e.target.checked)}
            />
            <span>
              Ik ga akkoord met de{' '}
              <Link href="/terms" target="_blank" rel="noopener noreferrer" className={styles.textLink}>
                voorwaarden
              </Link>{' '}
              en het{' '}
              <Link href="/returns" target="_blank" rel="noopener noreferrer" className={styles.textLink}>
                retourbeleid
              </Link>
              .
            </span>
          </label>

          <Button variant="primary" size="lg" className={styles.pay} onClick={pay} disabled={!canPay} loading={payLoading}>
            {payLoading ? 'Naar de betaalpagina...' : 'Betalen'}
          </Button>
          {!addressComplete && <p className={styles.hint}>Vul je verzendadres in om verder te gaan.</p>}
          {addressComplete && !agreed && (
            <p className={styles.hint}>Ga akkoord met de voorwaarden en het retourbeleid om verder te gaan.</p>
          )}
        </div>
      </div>
    </main>
  )
}
