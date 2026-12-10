import { gsap } from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { stepAngle } from './spin'

gsap.registerPlugin(Draggable, InertiaPlugin, ScrollTrigger)

/** Degrees per pixel dragged: a drag across a laptop stage is about one turn. */
const DEG_PER_PX = 0.75

/** What the carousel hands its motion layer. */
export interface SpinHost {
  stage: HTMLElement
  flash: HTMLElement
  bolt: HTMLElement
  /** Holds one [data-name="i"] line per product, a span per letter. */
  names: HTMLElement
  /** Holds one [data-angel="i"] figure per product, each on its own side of the stage. */
  angels: HTMLElement
  /** Holds the active product's [data-line] lines: name, price or status, sizes, button. */
  info: HTMLElement
  /** GSAP tweens its angle; draw() turns the angle into a picture. */
  spin: { angle: number }
  draw: () => void
  /** True while scroll may still turn the product: the tee, untouched. */
  canScrollTurn: () => boolean
}

export interface SpinMotion {
  turnBy(step: number): void
  swap(from: number, to: number, show: () => void): void
  /** True while a swap runs. */
  busy(): boolean
  /** Runs once the running swap lands; a later call replaces an earlier one. */
  whenIdle(run: () => void): void
  revert(): void
}

/** One ease for the whole block, so everything that moves in a swap feels like one movement. */
const EASE = 'power3.inOut'
/** How long the angel takes to glide behind the stage to the other side. */
const GLIDE = 1.3

/** The horizontal middle of an element's laid-out box, transforms included. */
function centre(el: HTMLElement): number {
  const box = el.getBoundingClientRect()
  return box.left + box.width / 2
}

/**
 * The carousel's motion, fetched only when the section comes near so GSAP
 * stays out of the page's first JavaScript. Dragging works with either motion
 * preference; coasting, the scroll turn and the lightning swap only with
 * prefers-reduced-motion: no-preference.
 */
export function attachMotion(host: SpinHost): SpinMotion {
  const { stage, flash, bolt, names, angels, info, spin, draw } = host
  let moving = false
  // The swap timeline owns the spin until it ends: no drag, key or scroll may touch it.
  let busy = false
  let queued: (() => void) | null = null
  let timeline: gsap.core.Timeline | undefined
  let drag: Draggable | undefined
  let scroll: gsap.core.Tween | undefined
  const letters = (i: number) => names.querySelectorAll<HTMLElement>(`[data-name="${i}"] span`)
  const angel = (i: number) => angels.querySelector<HTMLElement>(`[data-angel="${i}"]`)
  const lines = () => info.querySelectorAll<HTMLElement>('[data-line]')

  // The visitor took over: scroll no longer turns the product.
  const takeOver = () => {
    scroll?.scrollTrigger?.kill()
    scroll?.kill()
    scroll = undefined
    gsap.killTweensOf(spin)
  }

  const ctx = gsap.context(() => {
    gsap.matchMedia().add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, (context) => {
      moving = Boolean(context.conditions?.motion)
      let start = 0
      ;[drag] = Draggable.create(document.createElement('div'), {
        trigger: stage,
        type: 'x',
        inertia: moving,
        onPress() {
          takeOver()
          start = spin.angle
        },
        onDrag: turn,
        onThrowUpdate: turn,
      })
      function turn(this: Draggable) {
        if (busy) return
        spin.angle = start + (this.x - this.startX) * DEG_PER_PX
        draw()
      }
      stage.setAttribute('data-draggable', '')
      // The tee turns from front to back while the stage scrolls into view, ending on the print.
      if (moving && host.canScrollTurn()) {
        scroll = gsap.to(spin, {
          angle: 180,
          ease: 'none',
          onUpdate: draw,
          scrollTrigger: { trigger: stage, start: 'top 85%', end: 'center 65%', scrub: 0.6 },
        })
      }
      return () => {
        moving = false
        drag = undefined
        stage.removeAttribute('data-draggable')
      }
    })
  })

  return {
    turnBy(step) {
      if (busy) return
      ctx.add(() => {
        takeOver()
        const angle = stepAngle(spin.angle, step)
        if (moving) {
          gsap.to(spin, { angle, duration: 0.25, ease: 'power2.out', onUpdate: draw })
        } else {
          spin.angle = angle
          draw()
        }
      })
    },

    swap(from, to, show) {
      if (busy) return
      ctx.add(() => {
        takeOver()
        if (!moving) {
          spin.angle = 0
          show()
          return
        }
        busy = true
        drag?.tween?.kill()
        drag?.disable()
        const out = letters(from)
        const [oldAngel, newAngel] = [angel(from), angel(to)]
        // Each angel sits at its own side; the distance between them is the glide. On a phone the two
        // sides lie close, so the glide is at least a third of the block, towards the new angel's side.
        const side = newAngel?.hasAttribute('data-mirrored') ? 1 : -1
        const apart = oldAngel && newAngel ? Math.abs(centre(newAngel) - centre(oldAngel)) : 0
        const dx = side * Math.max(apart, angels.clientWidth / 3)
        const turn = Math.sign(dx) * 10
        const settle = () => {
          gsap.set([out, oldAngel, newAngel, info, lines()], { clearProps: 'transform,opacity,visibility' })
          busy = false
          timeline = undefined
          drag?.enable()
          const next = queued
          queued = null
          next?.()
        }
        // One movement: the old angel glides behind the stage to the other side and fades as the
        // new one comes out of it; the lines leave one by one, the product turns half away while
        // the 7 strikes across the stage, and in the flash product, name, side and lines change.
        // Inline from the start: the side switch halfway must not hand the angels back to the stylesheet.
        gsap.set(oldAngel, { autoAlpha: 1 })
        gsap.set(newAngel, { autoAlpha: 0 })
        timeline = gsap.timeline({ onComplete: settle })
          .to(lines(), { y: -24, autoAlpha: 0, duration: 0.35, ease: 'power2.in', stagger: 0.06 }, 0)
          .to(spin, { angle: '+=180', duration: 0.45, ease: 'power2.in', onUpdate: draw }, 0)
          .to(out, { yPercent: -30, opacity: 0, duration: 0.25, ease: 'power2.in', stagger: 0.01 }, 0.12)
        if (oldAngel) {
          timeline.to(oldAngel, { x: dx, rotate: turn, scale: 1.12, duration: GLIDE, ease: EASE }, 0)
            .to(oldAngel, { autoAlpha: 0, duration: GLIDE * 0.45, ease: 'power1.in' }, GLIDE * 0.15)
        }
        if (newAngel) {
          timeline.fromTo(newAngel, { x: -dx, rotate: -turn, scale: 0.88 }, { x: 0, rotate: 0, scale: 1, duration: GLIDE, ease: EASE, immediateRender: false }, 0)
            .to(newAngel, { autoAlpha: 1, duration: GLIDE * 0.45, ease: 'power1.out' }, GLIDE * 0.45)
        }
        timeline
          .fromTo(flash, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: 'power1.in' }, 0.35)
          .fromTo(bolt, { xPercent: -70, yPercent: -25, scale: 0.6, rotate: -12 }, { xPercent: 70, yPercent: 25, scale: 1.15, rotate: 6, duration: 0.55, ease: 'power3.out' }, 0.35)
          .call(() => {
            spin.angle = 180
            // The old lines are gone; hide the block while React puts the new ones in, then bring them in one by one.
            gsap.set(info, { autoAlpha: 0 })
            show()
            const fresh = lines()
            gsap.set(fresh, { y: 28, autoAlpha: 0 })
            gsap.set(info, { autoAlpha: 1 })
            timeline?.to(fresh, { y: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 0.55)
          }, [], 0.5)
          .fromTo(letters(to), { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.02, immediateRender: false }, 0.5)
          .to(flash, { autoAlpha: 0, duration: 0.35, ease: 'power1.out' }, 0.6)
          .to(spin, { angle: 360, duration: 0.8, ease: 'power3.out', onUpdate: draw }, 0.6)
      })
    },

    busy: () => busy,

    whenIdle(run) {
      queued = run
    },

    revert() {
      queued = null
      timeline = undefined
      ctx.revert()
    },
  }
}
