'use client'

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import Image from 'next/image'
import { gsap } from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { buttonClasses } from '@/components/ui/Button/Button'
import { BEELDMERK } from '@/lib/brand'
import { FRAME_COUNT, frameAt, frameSrc } from './spin'
import styles from './FitCarousel.module.css'

gsap.registerPlugin(useGSAP, Draggable, InertiaPlugin, ScrollTrigger)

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

/** Degrees per pixel dragged: a drag across a laptop stage is about one turn. */
const DEG_PER_PX = 0.75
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
    img.src = src
    frames.set(src, img)
  }
  return img
}

function preloadAll(slug: string) {
  for (let frame = 0; frame < FRAME_COUNT; frame++) preload(frameSrc(slug, frame))
}

const pad = (n: number) => String(n).padStart(2, '0')

/** The still front of a product with its name large behind it: what shows before the script runs, or without it. */
function Still({ product }: { product: SpinProduct }) {
  return (
    <>
      <p className={styles.ghost} aria-hidden="true">{product.name}</p>
      {/* Unoptimized so the canvas reuses the same file from the cache instead of fetching a second copy. */}
      <Image src={frameSrc(product.slug, 0)} alt={`${product.name}, voorkant`} width={FRAME_W} height={FRAME_H} unoptimized className={styles.still} />
    </>
  )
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
 * flash of the lightning 7. All motion sits behind prefers-reduced-motion.
 */
export default function FitCarousel({ products, waitlistHref }: FitCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const boltRef = useRef<HTMLSpanElement>(null)
  // GSAP tweens this object; draw() turns its angle into a picture.
  const spin = useRef({ angle: 0 })
  const active = useRef(0)
  const drawn = useRef('')
  const motion = useRef(false)
  const busy = useRef(false)
  const scrollTween = useRef<gsap.core.Tween | null>(null)
  const [index, setIndex] = useState(0)
  const [announce, setAnnounce] = useState('')
  const product = products[index]

  const draw = useCallback(function draw() {
    const canvas = canvasRef.current
    const src = frameSrc(products[active.current].slug, frameAt(spin.current.angle))
    if (!canvas || src === drawn.current) return
    const img = preload(src)
    if (!img.naturalWidth) {
      img.addEventListener('load', draw, { once: true })
      return
    }
    canvas.getContext('2d')?.drawImage(img, 0, 0, FRAME_W, FRAME_H)
    drawn.current = src
    // From now on the canvas covers the still picture.
    stageRef.current?.setAttribute('data-live', '')
  }, [products])

  // The visitor took over: scroll no longer turns the product.
  const takeOver = useCallback(() => {
    scrollTween.current?.scrollTrigger?.kill()
    scrollTween.current?.kill()
    scrollTween.current = null
    gsap.killTweensOf(spin.current)
  }, [])

  // Fetch the active product's pictures when the section comes near, the rest when the browser is idle.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      preloadAll(products[active.current].slug)
      draw()
      const rest = () => products.forEach((p) => preloadAll(p.slug))
      // Safari has no requestIdleCallback.
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(rest)
      else setTimeout(rest, 2000)
    }, { rootMargin: '800px 0px' })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [products, draw])

  const { contextSafe } = useGSAP(() => {
    const stage = stageRef.current
    if (!stage) return
    const mm = gsap.matchMedia()
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, (context) => {
      motion.current = Boolean(context.conditions?.motion)
      let start = 0
      // Dragging is direct, so it stays with reduced motion; only the coasting after release is motion.
      Draggable.create(document.createElement('div'), {
        trigger: stage,
        type: 'x',
        inertia: motion.current,
        onPress() {
          takeOver()
          start = spin.current.angle
        },
        onDrag: turn,
        onThrowUpdate: turn,
      })
      function turn(this: Draggable) {
        if (busy.current) return
        spin.current.angle = start + (this.x - this.startX) * DEG_PER_PX
        draw()
      }
      // The tee turns from front to back while the stage scrolls into view, ending on the print.
      if (motion.current && active.current === 0 && spin.current.angle === 0) {
        scrollTween.current = gsap.to(spin.current, {
          angle: 180,
          ease: 'none',
          onUpdate: draw,
          scrollTrigger: { trigger: stage, start: 'top 85%', end: 'center 65%', scrub: 0.6 },
        })
      }
      return () => {
        motion.current = false
      }
    })
  }, { scope: rootRef })

  const onKeyDown = contextSafe((event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step || busy.current) return
    event.preventDefault()
    takeOver()
    const angle = Math.round(spin.current.angle / 10) * 10 + step * 10
    if (motion.current) {
      gsap.to(spin.current, { angle, duration: 0.25, ease: 'power2.out', onUpdate: draw })
    } else {
      spin.current.angle = angle
      draw()
    }
  })

  const swap = contextSafe((step: number) => {
    if (busy.current) return
    const next = (active.current + step + products.length) % products.length
    takeOver()
    preloadAll(products[next].slug)
    const show = () => {
      active.current = next
      setIndex(next)
      setAnnounce(`${products[next].name}, ${next + 1} van ${products.length}`)
      draw()
    }
    if (!motion.current) {
      spin.current.angle = 0
      show()
      return
    }
    // The lightning swap: half a turn away, the 7 strikes across the stage, the new product turns to the front.
    busy.current = true
    gsap.timeline({ onComplete: () => { busy.current = false } })
      .to(spin.current, { angle: '+=180', duration: 0.45, ease: 'power2.in', onUpdate: draw })
      .fromTo(flashRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, ease: 'none' }, '-=0.1')
      .fromTo(boltRef.current, { xPercent: -70, yPercent: -25, scale: 0.6, rotate: -12 }, { xPercent: 70, yPercent: 25, scale: 1.15, rotate: 6, duration: 0.55, ease: 'power3.out' }, '<')
      .call(() => {
        spin.current.angle = 180
        show()
      })
      .to(flashRef.current, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }, '+=0.1')
      .to(spin.current, { angle: 360, duration: 0.8, ease: 'power3.out', onUpdate: draw }, '<')
  })

  return (
    <>
      <div ref={rootRef} className={styles.carousel}>
        <div
          ref={stageRef}
          className={styles.stage}
          tabIndex={0}
          role="group"
          aria-roledescription="draaibaar product"
          aria-label={`${product.name}. Sleep of gebruik de pijltjestoetsen om te draaien.`}
          onKeyDown={onKeyDown}
        >
          <Still product={product} />
          <canvas ref={canvasRef} width={FRAME_W} height={FRAME_H} className={styles.canvas} aria-hidden="true" />
          <div ref={flashRef} className={styles.flash} aria-hidden="true">
            <span ref={boltRef} className={styles.bolt}>
              <Image src={BEELDMERK.varsity.src} alt="" width={BEELDMERK.varsity.width} height={BEELDMERK.varsity.height} sizes="(min-width: 1024px) 280px, 45vw" />
            </span>
          </div>
        </div>
        <div className={styles.side}>
          <Info product={product} waitlistHref={waitlistHref} />
          <div className={styles.controls}>
            <button type="button" className={`${buttonClasses('ghost')} ${styles.arrow}`} aria-label="Vorig product" onClick={() => swap(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <p className={styles.counter}>{`${pad(index + 1)} / ${pad(products.length)}`}</p>
            <button type="button" className={`${buttonClasses('ghost')} ${styles.arrow}`} aria-label="Volgend product" onClick={() => swap(1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
        <p className={styles.srOnly} aria-live="polite">{announce}</p>
      </div>
      {/* Without a script the buttons cannot swap: every other product stands still below the first. */}
      <noscript>
        {products.slice(1).map((other) => (
          <div key={other.slug} className={styles.carousel}>
            <div className={styles.stage}><Still product={other} /></div>
            <div className={styles.side}><Info product={other} waitlistHref={waitlistHref} /></div>
          </div>
        ))}
      </noscript>
    </>
  )
}
