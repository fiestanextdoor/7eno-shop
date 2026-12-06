'use client'

import { useState } from 'react'
import { flushSync } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import Button from '@/components/ui/Button/Button'
import WaitlistForm from '@/components/ui/WaitlistForm/WaitlistForm'
import { usePurchase } from '@/hooks/usePurchase'
import type { QuickAddData } from '@/lib/tiles'
import { useCartStore } from '@/store/cart'
import styles from './FitPicker.module.css'

/** One colour of a fit. In the shop each colour is its own product, so `buy` belongs to the colour. */
export interface FitColour {
  name: string
  /** The cut-out, 1000 by 1000. */
  src: string
  /** CSS colour of the swatch, a --c-swatch token. */
  swatch: string
  /** Present once this colour can be bought. */
  buy?: { productName: string; href: string; image: string | null; quick: QuickAddData } | null
}

export interface Fit {
  id: string
  name: string
  /** "Oversized": its label in the switch between the two fits. */
  short: string
  lead: string
  colours: FitColour[]
}

/**
 * Runs a state change as a view transition where the browser has them: the
 * hoodie that keeps its name (`fit-oversized`) moves from where it was to
 * where it lands, everything else fades. Elsewhere the change just happens.
 */
function withTransition(update: () => void) {
  if (typeof document.startViewTransition !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  document.startViewTransition(() => flushSync(update))
}

/**
 * "Kies je fit" as a product explainer: the hoodie in the middle, a card on
 * the left that says what it is (the two fits as its tabs, then the colours)
 * and a card on the right where it is bought. A thin line ties each card to
 * the hoodie.
 */
export default function FitPicker({ fits }: { fits: Fit[] }) {
  const [fitId, setFitId] = useState(fits[0].id)
  const [colourOf, setColourOf] = useState<Record<string, number>>({})
  const fit = fits.find((f) => f.id === fitId) ?? fits[0]
  const index = colourOf[fit.id] ?? 0
  const colour = fit.colours[index]

  return (
    <div className={styles.explainer}>
      <div className={styles.left}>
        <div className={`${styles.card} ${styles.info}`}>
          {/* The two fits are the tabs of the card. */}
          <div role="radiogroup" aria-label="Fit" className={styles.tabs}>
            {fits.map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={f.id === fit.id} className={styles.tab} onClick={() => f.id !== fit.id && withTransition(() => setFitId(f.id))}>
                {f.short}
              </button>
            ))}
          </div>
          <h3 className={styles.name}>{fit.name}</h3>
          <p className={styles.colourLine}>{fit.colours.map((c) => c.name).join(' / ')}</p>
          <p className={styles.lead}>{fit.lead}</p>
        </div>
        <div className={`${styles.card} ${styles.colours}`}>
          <p className={styles.label}>Kleur · {colour.name}</p>
          <div role="radiogroup" aria-label="Kleur" className={styles.swatches}>
            {fit.colours.map((c, i) => (
              <button key={c.name} type="button" role="radio" aria-checked={i === index} aria-label={c.name} className={styles.swatch} onClick={() => withTransition(() => setColourOf({ ...colourOf, [fit.id]: i }))}>
                <span className={styles.chip} style={{ background: c.swatch }} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.stage}>
        <span className={styles.bob} style={{ viewTransitionName: 'fit-hoodie' }}>
          <Image src={colour.src} alt={`${fit.name} in ${colour.name}`} width={1000} height={1000} sizes="(min-width: 1000px) 520px, 88vw" className={styles.cutout} />
        </span>
      </div>

      {/* Keyed on fit and colour: each colour is its own product, so its sizes and the chosen size start clean. */}
      <BuyCard key={`${fit.id}-${colour.name}`} fit={fit} colour={colour} />
    </div>
  )
}

function BuyCard({ fit, colour }: { fit: Fit; colour: FitColour }) {
  const buy = colour.buy ?? null
  const openCart = useCartStore((s) => s.openCart)
  // The product page's own buy state. A colour that is not in the shop yet has no variants and so no sizes.
  const purchase = usePurchase({
    provider: buy?.quick.provider ?? 'printful',
    productId: buy?.quick.productId ?? '',
    productName: buy?.productName ?? fit.name,
    variants: buy?.quick.variants ?? [],
    soldOut: buy?.quick.soldOut ?? false,
    imageFor: () => buy?.image ?? colour.src,
  })
  const sizeLabel = purchase.sizes.find((s) => s.value === purchase.selectedSize)?.label ?? null

  function add() {
    if (purchase.needsSize || purchase.selectionSoldOut) return
    purchase.addToCart()
    openCart()
  }

  const cartLabel = purchase.added
    ? 'Toegevoegd aan winkelwagen'
    : purchase.needsSize
      ? 'Kies je maat'
      : sizeLabel ? `Voeg toe aan winkelwagen · ${sizeLabel}` : 'Voeg toe aan winkelwagen'

  return (
    <div className={`${styles.card} ${styles.buy}`}>
      {buy ? (
        <>
          <div className={styles.group}>
            <div className={styles.sizeHead}>
              <p className={styles.label}>Maat</p>
              {purchase.price && <p className={styles.price}>{purchase.price}</p>}
            </div>
            <div className={styles.sizes}>
              {purchase.sizes.map((size) => (
                <button
                  key={size.value}
                  type="button"
                  className={styles.size}
                  aria-pressed={size.value === purchase.selectedSize}
                  data-sold-out={size.soldOut ? 'true' : undefined}
                  onClick={() => purchase.selectSize(size.value)}
                >
                  {size.label}
                  {size.soldOut && <span className={styles.srOnly}> (uitverkocht)</span>}
                </button>
              ))}
            </div>
            {/* shortcut: a link to the size guide page, not the dialog; the dialog needs the Printful table per product, load it here once the hoodies are in the shop. */}
            <Link href="/size-guide" className={styles.guide}>Maattabel</Link>
          </div>
          {purchase.selectionSoldOut ? (
            <Link href={buy.href} className={styles.guide}>Uitverkocht. Meld je aan op de productpagina.</Link>
          ) : (
            <Button variant="primary" size="lg" onClick={add} disabled={purchase.needsSize} className={styles.add}>
              {cartLabel}
            </Button>
          )}
        </>
      ) : (
        <div className={styles.group}>
          <p className={styles.label}>Binnenkort beschikbaar</p>
          <WaitlistForm dropId="olympn-sport" />
        </div>
      )}

    </div>
  )
}
