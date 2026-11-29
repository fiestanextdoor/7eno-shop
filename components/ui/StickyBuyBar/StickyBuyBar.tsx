'use client'

import { useEffect, useState } from 'react'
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
 * True while the buy panel's own button (marked data-buy-main) is on screen.
 * The bar then stays away: two buttons for the same thing in one view read as
 * a mistake.
 */
function useMainButtonInView(): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const main = document.querySelector('[data-buy-main]')
    if (!main || typeof IntersectionObserver !== 'function') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(main)
    return () => observer.disconnect()
  }, [])
  return inView
}

/**
 * Mobile "In winkelwagen" bar. Sticky at the bottom of the product block, so it
 * stops above the footer instead of covering it; hidden from 1024px, where
 * the buy panel itself is sticky, and while the panel's own button is in view.
 */
export default function StickyBuyBar({ name, purchase, anchors }: StickyBuyBarProps) {
  const mainInView = useMainButtonInView()
  let label = purchase.added ? 'Toegevoegd' : 'In winkelwagen'
  let onClick: () => void = purchase.addToCart
  if (purchase.selectionSoldOut) {
    label = 'Houd me op de hoogte'
    onClick = () => reveal(anchors.notify, 'input[type="email"]')
  } else if (purchase.needsSize) {
    label = 'Kies een maat'
    onClick = () => reveal(anchors.sizes, '[role="radio"][tabindex="0"]')
  }

  return (
    <div className={styles.bar} data-sticky-buy="" data-away={mainInView ? 'true' : 'false'} inert={mainInView}>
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
