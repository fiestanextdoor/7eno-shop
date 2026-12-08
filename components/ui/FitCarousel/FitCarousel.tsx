'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react'
import Image from 'next/image'
import { buttonClasses } from '@/components/ui/Button/Button'
import { BEELDMERK } from '@/lib/brand'
import { FRAME_COUNT, frameAt, frameSrc, stepAngle } from './spin'
import type { SpinMotion } from './motion'
import styles from './FitCarousel.module.css'

export interface SpinProduct {
  /** Folder under public/products holding spin/000.webp to spin/350.webp. */
  slug: string
  name: string
}

interface FitCarouselProps {
  products: SpinProduct[]
  /** Where the one button leads: the waitlist on the same page. */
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

// False in the server's HTML and during hydration, true after: the drag and key hints only exist with a script.
const noSubscribe = () => () => {}
const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false)

/** The product's name very large on the section ground, behind the stage. Letters are spans, so a swap can move them. */
function BigName({ product, index, active }: { product: SpinProduct; index: number; active: boolean }) {
  return (
    <p data-name={index} data-active={active ? '' : undefined} className={styles.bigName}>
      {[...product.name].map((letter, i) => <span key={i}>{letter}</span>)}
    </p>
  )
}

/** The still front of a product: what shows before the frames are drawn, when one fails, or without a script. */
function Still({ product }: { product: SpinProduct }) {
  // Unoptimized so the canvas reuses the same file from the cache instead of fetching a second copy.
  return <Image src={frameSrc(product.slug, 0)} alt={`${product.name}, voorkant`} width={FRAME_W} height={FRAME_H} unoptimized className={styles.still} />
}

function Info({ product, waitlistHref }: { product: SpinProduct; waitlistHref: string }) {
  return (
    <div className={styles.info}>
      <h3 className={styles.name}>{product.name}</h3>
      <p className={styles.status}>Binnenkort beschikbaar</p>
      <a href={waitlistHref} className={`${buttonClasses('primary', 'lg')} ${styles.cta}`}>Op de wachtlijst</a>
    </div>
  )
}

/**
 * "Kies je fit" as a turntable: one product at a time on a cream stage, turned
 * by dragging or the arrow keys through 36 rendered pictures, swapped with a
 * flash of the lightning 7. The motion layer (GSAP) loads when the section
 * comes near; until then, and without it, the buttons swap at once.
 */
export default function FitCarousel({ products, waitlistHref }: FitCarouselProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const boltRef = useRef<HTMLSpanElement>(null)
  const namesRef = useRef<HTMLDivElement>(null)
  const spin = useRef({ angle: 0 })
  const active = useRef(0)
  const drawn = useRef('')
  const motion = useRef<SpinMotion | null>(null)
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
        const [flash, bolt, names] = [flashRef.current, boltRef.current, namesRef.current]
        if (gone || !flash || !bolt || !names) return
        motion.current = attachMotion({
          stage, flash, bolt, names, spin: spin.current, draw,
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
    const from = active.current
    const next = (from + step + products.length) % products.length
    preloadAll(products[next].slug)
    if (motion.current) {
      motion.current.swap(from, next, () => show(next))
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

  // Only with a script can the stage be turned, so only then is it focusable and does it say how.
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
      <div className={styles.carousel}>
        <div className={styles.stageArea}>
          <div ref={namesRef} className={styles.names} aria-hidden="true">
            {products.map((p, i) => <BigName key={p.slug} product={p} index={i} active={i === index} />)}
          </div>
          <div ref={stageRef} className={styles.stage} {...turnable}>
            <Still product={product} />
            <canvas ref={canvasRef} width={FRAME_W} height={FRAME_H} className={styles.canvas} aria-hidden="true" />
            <div ref={flashRef} className={styles.flash} aria-hidden="true">
              <span ref={boltRef} className={styles.bolt}>
                <Image src={BEELDMERK.varsity.src} alt="" width={BEELDMERK.varsity.width} height={BEELDMERK.varsity.height} sizes="(min-width: 1024px) 280px, 40vw" />
              </span>
            </div>
          </div>
        </div>
        <div className={styles.controls}>
          <button type="button" className={`${buttonClasses('ghost')} ${styles.arrow}`} aria-label="Vorig product" onClick={() => swap(-1)} onPointerEnter={warmAll} onFocus={warmAll}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <p className={styles.counter}>{`${pad(index + 1)} / ${pad(products.length)}`}</p>
          <button type="button" className={`${buttonClasses('ghost')} ${styles.arrow}`} aria-label="Volgend product" onClick={() => swap(1)} onPointerEnter={warmAll} onFocus={warmAll}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
        <Info product={product} waitlistHref={waitlistHref} />
        <p className={styles.srOnly} aria-live="polite">{announce}</p>
      </div>
      {/* Without a script the buttons cannot swap: every other product stands still below the first. */}
      <noscript className={styles.fallback}>
        {products.slice(1).map((other, i) => (
          <div key={other.slug} className={styles.carousel}>
            <div className={styles.stageArea}>
              <div className={styles.names} aria-hidden="true"><BigName product={other} index={i + 1} active /></div>
              <div className={styles.stage}><Still product={other} /></div>
            </div>
            <Info product={other} waitlistHref={waitlistHref} />
          </div>
        ))}
      </noscript>
    </>
  )
}
