'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import styles from './PiecePanel.module.css'

export interface PieceColour {
  name: string
  src: string
  /** CSS colour of the swatch, a --c-swatch token. */
  swatch: string
}

export interface PiecePanelProps {
  name: string
  href: string
  /** "€ 89,95" once the piece is in the shop. */
  price: string | null
  colours: PieceColour[]
}

/**
 * One piece on the home page, built like a shop tile: a large picture, the
 * name and price under it, and its colours as swatches. Pointing at or
 * choosing a swatch shows that colour in the picture.
 */
export default function PiecePanel({ name, href, price, colours }: PiecePanelProps) {
  const [active, setActive] = useState(0)
  const shown = colours[active]

  return (
    <article className={styles.piece}>
      <Link href={href} className={styles.lead}>
        <Image src={shown.src} alt={`${name} in ${shown.name}`} fill sizes="(min-width: 768px) 50vw, 100vw" className={styles.image} />
      </Link>
      <div className={styles.info}>
        <h2 className={styles.name}>
          <Link href={href} className={styles.nameLink}>{name}</Link>
        </h2>
        {price && <p className={styles.price}>{price}</p>}
        <ul className={styles.colours} aria-label={`Kleuren van de ${name.toLowerCase()}`}>
          {colours.map((colour, i) => (
            <li key={colour.name}>
              <button
                type="button"
                className={styles.swatch}
                style={{ background: colour.swatch }}
                aria-pressed={i === active}
                aria-label={colour.name}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
              />
            </li>
          ))}
        </ul>
        <p className={styles.colourName}>{shown.name}</p>
      </div>
    </article>
  )
}
