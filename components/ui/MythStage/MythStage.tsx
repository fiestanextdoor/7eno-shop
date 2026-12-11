'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, type KeyboardEvent } from 'react'
import { buttonClasses } from '@/components/ui/Button/Button'
import { MEMBERS_NAME } from '@/lib/members'
import styles from './MythStage.module.css'

/** The three senses of the name, each with the picture the stage shows for it. */
const SENSES = [
  {
    title: 'De bliksem',
    text: 'Zeus, oppergod van de Olympus, regeerde met de bliksemschicht. In ons beeldmerk slaat die bliksem dwars door de 7.',
    src: '/brand/mythe/bliksem.webp',
  },
  {
    title: 'De olijfkrans',
    text: 'In het oude Olympia wonnen atleten geen goud, maar een krans van olijftakken. Die krans loopt door ons patroon.',
    src: '/brand/mythe/olijfkrans.webp',
  },
  {
    title: 'De Olympus',
    text: `De berg waar de goden woonden. Bij ons is dat ${MEMBERS_NAME}: de leden die een nieuwe editie als eerste zien.`,
    src: '/brand/mythe/olympus.webp',
  },
] as const

const SIZES = '(min-width: 761px) 47vw, 100vw'

/**
 * De mythe achter 7ENO as a stage: crimson carries the words and the picture
 * beside it changes per sense with one hard wipe. All motion is CSS
 * (MythStage.module.css). The outlined headword ZENO stands in the footer.
 */
export default function MythStage() {
  // `from` is the sense left behind: its picture stays underneath during the wipe. null = untouched.
  const [{ on, from }, setPick] = useState<{ on: number; from: number | null }>({ on: 0, from: null })

  const pick = (n: number) => setPick((now) => (now.on === n ? now : { on: n, from: now.on }))

  const onKey = (event: KeyboardEvent<HTMLOListElement>) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (on + step + SENSES.length) % SENSES.length
    pick(next)
    event.currentTarget.querySelectorAll('button')[next]?.focus()
  }

  return (
    <section
      id="mythe"
      className={styles.root}
      data-tone="dark"
      data-sense={on + 1}
      data-moved={from !== null || undefined}
      aria-labelledby="home-myth-title"
    >
      <div className={styles.inner}>
        <h2 id="home-myth-title" className={styles.srOnly}>De mythe achter 7ENO</h2>

        <div className={styles.intro}>
          <p className={styles.say}>De 7 is een Z: je zegt <strong>Zeno</strong>.</p>
          <p className={styles.lead}>Alles aan het merk komt van de Olympus, van het beeldmerk tot het patroon.</p>
          <Link href="/about" className={`${buttonClasses('primary', 'md')} ${styles.more}`}>
            Over 7ENO
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </Link>
        </div>

        <div className={styles.stage} aria-hidden="true">
          {SENSES.map((sense, n) => (
            <span key={sense.src} className={styles.layer} data-n={n + 1} data-state={n === on ? 'on' : n === from ? 'under' : undefined}>
              <Image className={styles.picture} src={sense.src} alt="" fill sizes={SIZES} />
              {n === 0 && <Image className={`${styles.picture} ${styles.flash}`} src={sense.src} alt="" fill sizes={SIZES} />}
            </span>
          ))}
        </div>

        <ol className={styles.senses} onKeyDown={onKey}>
          {SENSES.map((sense, n) => (
            <li key={sense.title} className={styles.sense} data-on={n === on || undefined}>
              <span className={styles.number} aria-hidden="true">{n + 1}</span>
              <h3 className={styles.senseTitle}>
                <button type="button" className={styles.pick} aria-current={n === on} onClick={() => pick(n)}>{sense.title}</button>
              </h3>
              <p className={styles.senseText}>{sense.text}</p>
            </li>
          ))}
        </ol>
        <span className={styles.srOnly} aria-live="polite">{`Betekenis ${on + 1}, ${SENSES[on].title}`}</span>
      </div>
    </section>
  )
}
