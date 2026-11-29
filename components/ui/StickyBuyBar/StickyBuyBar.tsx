'use client'

import Button from '@/components/ui/Button/Button'
import type { BuyPanelAnchors } from '@/components/ui/BuyPanel/BuyPanel'
import type { Purchase } from '@/hooks/usePurchase'
import styles from './StickyBuyBar.module.css'

export interface StickyBuyBarProps {
  name: string
  purchase: Purchase
  anchors: BuyPanelAnchors
}

/** Scroll the anchor into view and focus `selector` inside it, else the anchor. */
function reveal(id: string, selector: string) {
  const root = document.getElementById(id)
  if (!root) return
  root.scrollIntoView?.({ block: 'center' })
  ;(root.querySelector<HTMLElement>(selector) ?? root).focus()
}

/**
 * Mobile "In winkelwagen" bar. Sticky at the bottom of the product block, so it
 * stops above the footer instead of covering it; hidden from 1024px, where
 * the buy panel itself is sticky.
 */
export default function StickyBuyBar({ name, purchase, anchors }: StickyBuyBarProps) {
  let label = purchase.added ? 'Toegevoegd aan winkelwagen' : 'In winkelwagen'
  let onClick: () => void = purchase.addToCart
  if (purchase.selectionSoldOut) {
    label = 'Houd me op de hoogte'
    onClick = () => reveal(anchors.notify, 'input[type="email"]')
  } else if (purchase.needsSize) {
    label = 'Kies een maat'
    onClick = () => reveal(anchors.sizes, '[role="radio"][tabindex="0"]')
  }

  return (
    <div className={styles.bar} data-sticky-buy="">
      <div className={styles.summary}>
        <p className={styles.name}>{name}</p>
        {purchase.price && <p className={styles.price}>{purchase.price}</p>}
      </div>
      <Button variant="primary" onClick={onClick}>
        {label}
      </Button>
    </div>
  )
}
