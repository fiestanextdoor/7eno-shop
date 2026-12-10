'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { buttonClasses } from '@/components/ui/Button/Button'
import type { SpinBuy } from './Buy'
import { FRAME_COUNT, frameAt, frameSrc, stepAngle } from './spin'
import type { SpinMotion } from './motion'
import styles from './FitCarousel.module.css'

export type { SpinBuy } from './Buy'

// The cart code only loads when a product on the turntable is for sale.
const Buy = dynamic(() => import('./Buy'))

export interface AngelImage {
  src: string
  width: number
  height: number
}

export interface SpinProduct {
  /** Folder under public/products holding spin/000.webp to spin/350.webp. */
  slug: string
  name: string
  /** The giant name in two words: the first stands behind the bust's head, the second in front of its chest. */
  split: [string, string]
  /** The bust that looks at the product. Decoration only. */
  angel: AngelImage
  /** An extra line under the status, such as where the print comes from. */
  credit?: ReactNode
  /** Sizes and "In winkelwagen" once the product is in the shop; without it, "Bekijk product". */
  buy?: SpinBuy | null
}

interface FitCarouselProps {
  products: SpinProduct[]
  /** Where "Bekijk product" leads while a product is not in the shop: the waitlist on the same page. */
  waitlistHref: string
}

/** The renders are 1200 x 1500; the canvas draws them at full size and CSS scales it. */
const FRAME_W = 1200
const FRAME_H = 1500

// One shared cache: a frame is fetched once, whichever carousel asks.
const frames = new Map<string, HTMLImageElement>()

function preload(src: string): HTMLImageElement {
  let img = frames.get(src)
  if (!img) {
    // window.Image: the bare name is next/image in this file.
    img = new window.Image()
    img.decoding = 'async'
    // A failed frame is forgotten, so the next turn past it tries again; until then the still stays.
    img.addEventListener('error', () => frames.delete(src), { once: true })
    img.src = src
    frames.set(src, img)
  }
  return img
}

function preloadAll(slug: string) {
  for (let frame = 0; frame < FRAME_COUNT; frame++) preload(frameSrc(slug, frame))
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Every other product stands mirrored: the bust on the right, looking left at the card. */
export const isMirrored = (index: number) => index % 2 === 1

// False in the server's HTML and during hydration, true after: the drag and key hints only exist with a script.
const noSubscribe = () => () => {}
const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false)

/** The two halves of the giant name; outside the room in sky and cream, inside it in navy. */
function Words({ product, index }: { product: SpinProduct; index: number }) {
  const mirrored = isMirrored(index) ? '' : undefined
  return (
    <>
      <p className={styles.word} data-word="back" data-product={index} data-mirrored={mirrored}>{product.split[0]}</p>
      <p className={styles.word} data-word="front" data-product={index} data-mirrored={mirrored}>{product.split[1]}</p>
    </>
  )
}

/** One product's name around its bust: the first word behind the head, the second in front of the chest. */
function Figure({ product, index, active }: { product: SpinProduct; index: number; active: boolean }) {
  const { src, width, height } = product.angel
  const mirrored = isMirrored(index) ? '' : undefined
  return (
    <div className={styles.figure} data-figure={index} data-active={active ? '' : undefined} aria-hidden="true">
      <p className={styles.word} data-word="back" data-mirrored={mirrored}>{product.split[0]}</p>
      <Image src={src} alt="" width={width} height={height} sizes="(min-aspect-ratio: 6/5) 80vw, 105vw" className={styles.bust} data-bust data-mirrored={mirrored} draggable={false} />
      <p className={styles.word} data-word="front" data-mirrored={mirrored}>{product.split[1]}</p>
    </div>
  )
}

/** The still front of a product: what shows before the frames are drawn, when one fails, or without a script. */
function Still({ product }: { product: SpinProduct }) {
  // Unoptimized so the canvas reuses the same file from the cache instead of fetching a second copy.
  return <Image src={frameSrc(product.slug, 0)} alt={`${product.name}, voorkant`} width={FRAME_W} height={FRAME_H} unoptimized className={styles.still} />
}

/** Name on the gaze line, then the way on. Without a script there is never a buy button that cannot work. */
function InfoLines({ product, waitlistHref, scripted = true }: { product: SpinProduct; waitlistHref: string; scripted?: boolean }) {
  return (
    <>
      <h3 data-line className={styles.name}>{product.name}</h3>
      <span data-gaze className={styles.gaze} aria-hidden="true" />
      {product.buy && scripted ? (
        <Buy slug={product.slug} name={product.name} buy={product.buy} waitlistHref={waitlistHref} />
      ) : (
        <>
          <p data-line className={styles.status}>Binnenkort beschikbaar</p>
          {product.credit && <p data-line className={styles.credit}>{product.credit}</p>}
          <a data-line href={waitlistHref} className={`${buttonClasses('primary', 'md')} ${styles.cta}`}>Bekijk product</a>
        </>
      )}
    </>
  )
}

/**
 * "Kies je fit" as "De zaal": one product at a time on the navy band. The
 * giant name in Ultra is split around a large bust: the first word behind its
 * head, the second in front of its chest. The bust looks at a cream 4:5 card on
 * which the product turns (drag or arrow keys, 36 rendered pictures); a thin
 * sky line runs from the bust to the card and carries the name and the way on.
 * Every second product is the mirror. A swap is the handover: the card swells
 * into a cream room over the whole section, the names turn navy and the new
 * one shoves the old one out, then the room closes on the mirrored side around
 * the other product. The motion layer (GSAP) loads when the section comes
 * near; until then, and with reduced motion, the buttons swap at once.
 */
export default function FitCarousel({ products, waitlistHref }: FitCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const roomRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const infoRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<HTMLDivElement>(null)
  const spin = useRef({ angle: 0 })
  const active = useRef(0)
  const drawn = useRef('')
  const motion = useRef<SpinMotion | null>(null)
  // Steps clicked while a swap runs, added up and run when it lands.
  const pending = useRef(0)
  const [index, setIndex] = useState(0)
  const [announce, setAnnounce] = useState('')
  const hydrated = useHydrated()
  const product = products[index]

  const draw = useCallback(function draw() {
    const canvas = canvasRef.current
    const src = frameSrc(products[active.current].slug, frameAt(spin.current.angle))
    if (!canvas || src === drawn.current) return
    const img = preload(src)
    if (!img.complete) {
      img.addEventListener('load', draw, { once: true })
      return
    }
    if (!img.naturalWidth) return
    canvas.getContext('2d')?.drawImage(img, 0, 0, FRAME_W, FRAME_H)
    drawn.current = src
    // From now on the canvas covers the still picture.
    stageRef.current?.setAttribute('data-live', '')
  }, [products])

  const show = useCallback((next: number) => {
    active.current = next
    drawn.current = ''
    // The still of the new product shows until its own frame is drawn: never one product's picture under the other's name.
    stageRef.current?.removeAttribute('data-live')
    setIndex(next)
    setAnnounce(`${products[next].name}, ${next + 1} van ${products.length}`)
    draw()
  }, [products, draw])

  // Near the section: the active product's frames and the motion layer. The other product waits for a swap intent.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || typeof IntersectionObserver === 'undefined') return
    let gone = false
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      preloadAll(products[active.current].slug)
      draw()
      import('./motion').then(({ attachMotion }) => {
        const [root, card, room, shadow, info, controls] = [rootRef.current, cardRef.current, roomRef.current, shadowRef.current, infoRef.current, controlsRef.current]
        if (gone || !root || !card || !room || !shadow || !info || !controls) return
        motion.current = attachMotion({
          root, stage, card, room, shadow, info, controls, spin: spin.current, draw,
          canScrollTurn: () => active.current === 0 && spin.current.angle === 0,
        })
      })
    }, { rootMargin: '100px 0px' })
    observer.observe(stage)
    return () => {
      gone = true
      observer.disconnect()
      motion.current?.revert()
      motion.current = null
    }
  }, [products, draw])

  const warmAll = () => products.forEach((p) => preloadAll(p.slug))

  const swap = (step: number) => {
    const current = motion.current
    // A click during a swap is counted and runs when the swap lands, so nothing jumps.
    if (current?.busy()) {
      pending.current += step
      current.whenIdle(() => {
        const steps = pending.current
        pending.current = 0
        swap(steps)
      })
      return
    }
    const from = active.current
    const next = (((from + step) % products.length) + products.length) % products.length
    if (next === from) return
    preloadAll(products[next].slug)
    if (current) {
      // flushSync: the new layout must be in the DOM before the motion layer measures it.
      current.swap(from, next, () => flushSync(() => show(next)))
    } else {
      spin.current.angle = 0
      show(next)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    if (motion.current) {
      motion.current.turnBy(step)
    } else {
      spin.current.angle = stepAngle(spin.current.angle, step)
      draw()
    }
  }

  // Only with a script can the card be turned, so only then is it focusable and does it say how.
  const turnable = hydrated
    ? {
        tabIndex: 0,
        role: 'group',
        'aria-roledescription': 'draaibaar product',
        'aria-label': `${product.name}. Sleep of gebruik de pijltjestoetsen om te draaien.`,
        onKeyDown,
      }
    : {}

  return (
    <>
      <div ref={rootRef} className={styles.carousel} data-mirrored={isMirrored(index) ? '' : undefined}>
        {products.map((p, i) => <Figure key={p.slug} product={p} index={i} active={i === index} />)}
        <div ref={infoRef} className={styles.info}>
          {/* Keyed: a new product starts with its own, empty size choice. */}
          <InfoLines key={product.slug} product={product} waitlistHref={waitlistHref} />
        </div>
        {/* The room the card swells into during a swap: navy names on cream, hidden at rest. */}
        <div ref={shadowRef} className={styles.roomShadow} aria-hidden="true" />
        <div ref={roomRef} className={styles.room} aria-hidden="true">
          {products.map((p, i) => <Words key={p.slug} product={p} index={i} />)}
        </div>
        <div ref={cardRef} className={styles.card}>
          <div ref={stageRef} className={styles.stage} {...turnable}>
            <Still product={product} />
            <canvas ref={canvasRef} width={FRAME_W} height={FRAME_H} className={styles.canvas} aria-hidden="true" />
          </div>
        </div>
        <div ref={controlsRef} className={styles.controls}>
          <button type="button" className={styles.arrow} aria-label="Vorig product" onClick={() => swap(-1)} onPointerEnter={warmAll} onFocus={warmAll}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <p className={styles.counter}>{`${pad(index + 1)} / ${pad(products.length)}`}</p>
          <button type="button" className={styles.arrow} aria-label="Volgend product" onClick={() => swap(1)} onPointerEnter={warmAll} onFocus={warmAll}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
        <p className={styles.srOnly} aria-live="polite">{announce}</p>
      </div>
      {/* Without a script the buttons cannot swap: every other product stands still below the first, mirrored as it would be. */}
      <noscript className={styles.fallback}>
        {products.slice(1).map((other, i) => (
          <div key={other.slug} className={styles.carousel} data-mirrored={isMirrored(i + 1) ? '' : undefined}>
            <Figure product={other} index={i + 1} active />
            <div className={styles.info}><InfoLines product={other} waitlistHref={waitlistHref} scripted={false} /></div>
            <div className={styles.card}><div className={styles.stage}><Still product={other} /></div></div>
          </div>
        ))}
      </noscript>
    </>
  )
}
