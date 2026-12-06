'use client'

import { useEffect, useRef, useState } from 'react'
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
 * "Kies je fit": first the two hoodies side by side, nothing else. Choosing
 * one swaps the pair for that hoodie with its colours, sizes and the button
 * that puts it in the cart.
 */
export default function FitPicker({ fits }: { fits: Fit[] }) {
  const [chosenId, setChosenId] = useState<string | null>(null)
  const [colourOf, setColourOf] = useState<Record<string, number>>({})
  const nameRef = useRef<HTMLHeadingElement>(null)
  const fit = fits.find((f) => f.id === chosenId) ?? null

  // The button that was pressed is gone after choosing: hand the focus to the hoodie's name.
  useEffect(() => {
    if (chosenId) nameRef.current?.focus()
  }, [chosenId])

  // A link elsewhere on the page (the band under the hero) names its hoodie in data-fit: open that one here.
  useEffect(() => {
    const open = (event: MouseEvent) => {
      const id = (event.target as Element).closest<HTMLElement>('a[data-fit]')?.dataset.fit
      if (id) setChosenId(id)
    }
    document.addEventListener('click', open)
    return () => document.removeEventListener('click', open)
  }, [])

  if (!fit) {
    return (
      <div className={styles.choose}>
        {fits.map((f, i) => (
          <button key={f.id} type="button" className={styles.pick} onClick={() => withTransition(() => setChosenId(f.id))} aria-label={`Kies de ${f.name}`}>
            <span className={styles.bob} data-second={i === 1 ? 'true' : undefined} style={{ viewTransitionName: `fit-${f.id}` }}>
              <Image src={f.colours[colourOf[f.id] ?? 0].src} alt="" width={1000} height={1000} sizes="(min-width: 1000px) 456px, 46vw" className={styles.cutout} />
            </span>
          </button>
        ))}
      </div>
    )
  }

  const index = colourOf[fit.id] ?? 0
  const colour = fit.colours[index]

  return (
    <div className={styles.detail}>
      <div className={styles.stage}>
        <span className={styles.bob} style={{ viewTransitionName: `fit-${fit.id}` }}>
          <Image src={colour.src} alt={`${fit.name} in ${colour.name}`} width={1000} height={1000} sizes="(min-width: 761px) 480px, 88vw" className={styles.cutout} />
        </span>
      </div>
      {/* Keyed on fit and colour: each colour is its own product, so its sizes and the chosen size start clean. */}
      <BuyColumn
        key={`${fit.id}-${colour.name}`}
        fit={fit}
        colour={colour}
        colourIndex={index}
        nameRef={nameRef}
        onColour={(i) => withTransition(() => setColourOf({ ...colourOf, [fit.id]: i }))}
        fits={fits}
        onFit={(id) => withTransition(() => setChosenId(id))}
      />
    </div>
  )
}

interface BuyColumnProps {
  fit: Fit
  colour: FitColour
  colourIndex: number
  nameRef: React.RefObject<HTMLHeadingElement | null>
  onColour(index: number): void
  fits: Fit[]
  onFit(id: string): void
}

function BuyColumn({ fit, colour, colourIndex, nameRef, onColour, fits, onFit }: BuyColumnProps) {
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
    <div className={styles.buy}>
      {/* The other fit is one press away, top right of the block. */}
      <div role="radiogroup" aria-label="Fit" className={styles.fitSwitch}>
        {fits.map((f) => (
          <button key={f.id} type="button" role="radio" aria-checked={f.id === fit.id} className={styles.fitOption} onClick={() => f.id !== fit.id && onFit(f.id)}>
            {f.short}
          </button>
        ))}
      </div>
      <div className={styles.head}>
        <h3 ref={nameRef} tabIndex={-1} className={styles.name}>{fit.name}</h3>
        {buy && purchase.price && <p className={styles.price}>{purchase.price}</p>}
      </div>
      <p className={styles.lead}>{fit.lead}</p>

      <div className={styles.group}>
        <p className={styles.label}>Kleur · {colour.name}</p>
        <div role="radiogroup" aria-label="Kleur" className={styles.swatches}>
          {fit.colours.map((c, i) => (
            <button key={c.name} type="button" role="radio" aria-checked={i === colourIndex} aria-label={c.name} className={styles.swatch} onClick={() => onColour(i)}>
              <span className={styles.chip} style={{ background: c.swatch }} />
            </button>
          ))}
        </div>
      </div>

      {buy ? (
        <>
          <div className={styles.group}>
            <div className={styles.sizeHead}>
              <p className={styles.label}>Maat</p>
              {/* shortcut: a link to the size guide page, not the dialog; the dialog needs the Printful table per product, load it here once the hoodies are in the shop. */}
              <Link href="/size-guide" className={styles.guide}>Maattabel</Link>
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
