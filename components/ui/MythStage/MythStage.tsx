'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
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
const Z_TOP = 'M41 1170L737 357L537 357C480 357 416 400 416 613L66 613L66 27L1450 27L1450 357L754 1170Z'
const Z_FOOT = 'M41 1170L979 1170C1060 1170 1100 1100 1100 914L1450 914L1450 1500L41 1500Z'
const BOLT = '1150,60 1260,60 826,760 936,760 638,1240 528,1240 783,830 673,830'

/**
 * De mythe achter 7ENO as a stage: crimson carries the words, the picture
 * beside it changes per sense with one hard wipe, and the outlined headword
 * ZENO holds still across both. All motion is CSS (MythStage.module.css).
 */
export default function MythStage() {
  // `from` is the sense left behind: its picture stays underneath during the wipe. null = untouched.
  const [{ on, from }, setPick] = useState<{ on: number; from: number | null }>({ on: 0, from: null })
  const [seen, setSeen] = useState(false)
  const root = useRef<HTMLElement>(null)

  // The foot of the Z draws in once, when the block first comes on screen.
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === 'undefined') {
      setSeen(true)
      return
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        watch.disconnect()
      },
      { threshold: 0.35 },
    )
    watch.observe(root.current)
    return () => watch.disconnect()
  }, [])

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
      ref={root}
      id="mythe"
      className={styles.root}
      data-tone="dark"
      data-sense={on + 1}
      data-moved={from !== null || undefined}
      data-seen={seen || undefined}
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

        <p className={styles.word} aria-hidden="true">
          <span className={styles.z}>
            <svg viewBox="0 0 1491 1500">
              <path className={styles.zFill} stroke="var(--c-obsidian)" strokeWidth="80" d={Z_TOP} />
              <path className={styles.foot} pathLength={1} fill="none" stroke="var(--c-obsidian)" strokeWidth="54" d={Z_FOOT} />
              <path fill="none" stroke="var(--c-cream)" strokeWidth="44" d={Z_TOP} />
              <path className={styles.foot} pathLength={1} fill="none" stroke="var(--c-cream)" strokeWidth="18" d={Z_FOOT} />
            </svg>
            <svg className={styles.bolt} viewBox="0 0 1491 1500">
              <polygon fill="var(--c-brand)" stroke="var(--c-obsidian)" strokeWidth="54" points={BOLT} />
              <polygon fill="var(--c-brand)" stroke="var(--c-cream)" strokeWidth="18" points={BOLT} />
            </svg>
          </span>
          <span className={styles.eno}>
            ENO
            <span className={styles.fill}>ENO</span>
            <span className={styles.pattern}>ENO</span>
            <span className={styles.key}>ENO</span>
          </span>
        </p>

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
