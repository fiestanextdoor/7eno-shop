'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { buttonClasses } from '@/components/ui/Button/Button'
import styles from './PiecePanel.module.css'

export interface PieceColour {
  name: string
  src: string
  /** CSS colour of the swatch, a --c-swatch token. */
  swatch: string
  /** A photo of this colour worn, shown when the pointer is on the picture. */
  worn?: string
  /** Product page and price of this colour, once it is in the shop. */
  href?: string
  price?: string | null
}

export interface PiecePanelProps {
  name: string
  colours: PieceColour[]
  /** Picture on the right instead of the left, so two bands alternate. */
  flip?: boolean
}

/**
 * One of the two pieces as a full-width band on the home page: a large
 * picture on one half, the name, price, colours and the way to buy on the
 * other. Choosing a swatch shows that colour; pointing at the picture shows it
 * worn, where there is a photo of that.
 */
export default function PiecePanel({ name, colours, flip = false }: PiecePanelProps) {
  const [chosen, setChosen] = useState(0)
  // Pointing at a swatch previews it; only choosing one (click, tap, keyboard) makes it the chosen colour.
  const [preview, setPreview] = useState<number | null>(null)
  const shown = colours[preview ?? chosen]
  const pick = colours[chosen]

  const picture = (
    <>
      <Image src={shown.src} alt={`${name} in ${shown.name}`} fill sizes="(min-width: 900px) 50vw, 100vw" className={styles.image} />
      {shown.worn && (
        <Image src={shown.worn} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className={styles.worn} />
      )}
    </>
  )

  return (
    <article className={styles.piece} data-flip={flip ? 'true' : 'false'}>
      {pick.href ? (
        // The button below is the link the keyboard lands on; this one is for the pointer.
        <Link href={pick.href} className={styles.media} tabIndex={-1}>{picture}</Link>
      ) : (
        <div className={styles.media}>{picture}</div>
      )}
      <div className={styles.info}>
        <h3 className={styles.name}>{name}</h3>
        {pick.price && <p className={styles.price}>{pick.price}</p>}
        <div className={styles.colourRow}>
          <ul className={styles.colours} aria-label={`Kleuren van de ${name.toLowerCase()}`}>
            {colours.map((colour, i) => (
              <li key={colour.name}>
                <button
                  type="button"
                  className={styles.swatch}
                  style={{ background: colour.swatch }}
                  aria-pressed={i === chosen}
                  aria-label={colour.name}
                  onMouseEnter={() => setPreview(i)}
                  onMouseLeave={() => setPreview(null)}
                  onFocus={() => setChosen(i)}
                  onClick={() => setChosen(i)}
                />
              </li>
            ))}
          </ul>
          <p className={styles.colourName}>{shown.name}</p>
        </div>
        {pick.href && (
          <Link href={pick.href} className={buttonClasses('primary', 'lg')}>Bekijk en bestel</Link>
        )}
      </div>
    </article>
  )
}
