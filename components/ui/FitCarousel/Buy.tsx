'use client'

import Button, { buttonClasses } from '@/components/ui/Button/Button'
import SizeSelector from '@/components/ui/SizeSelector/SizeSelector'
import { usePurchase } from '@/hooks/usePurchase'
import type { NormalizedVariant, Provider } from '@/types/catalog'
import { frameSrc } from './spin'
import styles from './FitCarousel.module.css'

/** What the shop knows about a product once it is for sale: its sizes and prices. */
export interface SpinBuy {
  provider: Provider
  productId: string
  variants: NormalizedVariant[]
  soldOut: boolean
}

interface BuyProps {
  slug: string
  name: string
  buy: SpinBuy
  waitlistHref: string
}

/**
 * Price, size and "In winkelwagen" with the shop's own buy state and cart.
 * Loaded only when a product carries shop data, so the homepage does not ship
 * the cart code while nothing on the turntable is for sale. Every line carries
 * data-line, so a swap can move it.
 */
export default function Buy({ slug, name, buy, waitlistHref }: BuyProps) {
  const purchase = usePurchase({
    provider: buy.provider,
    productId: buy.productId,
    productName: name,
    variants: buy.variants,
    soldOut: buy.soldOut,
    imageFor: () => frameSrc(slug, 0),
  })
  if (buy.soldOut) {
    return (
      <>
        <p data-line className={styles.status}>Uitverkocht</p>
        <a data-line href={waitlistHref} className={`${buttonClasses('primary', 'lg')} ${styles.cta}`}>Op de wachtlijst</a>
      </>
    )
  }
  return (
    <>
      {purchase.price && <p data-line className={styles.status}>{purchase.price}</p>}
      {purchase.sizes.length > 1 && (
        <div data-line className={styles.sizes}>
          <SizeSelector sizes={purchase.sizes} value={purchase.selectedSize} onChange={purchase.selectSize} />
        </div>
      )}
      <div data-line className={styles.cta}>
        <Button variant="primary" size="lg" onClick={purchase.addToCart} disabled={purchase.needsSize || purchase.selectionSoldOut}>
          {purchase.added ? 'Toegevoegd' : purchase.selectionSoldOut ? 'Uitverkocht' : purchase.needsSize ? 'Kies een maat' : 'In winkelwagen'}
        </Button>
      </div>
    </>
  )
}
