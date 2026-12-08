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
  /** GSAP tweens its angle; draw() turns the angle into a picture. */
  spin: { angle: number }
  draw: () => void
  /** True while scroll may still turn the product: the tee, untouched. */
  canScrollTurn: () => boolean
}

export interface SpinMotion {
  turnBy(step: number): void
  swap(from: number, to: number, show: () => void): void
  revert(): void
}

/**
 * The carousel's motion, fetched only when the section comes near so GSAP
 * stays out of the page's first JavaScript. Dragging works with either motion
 * preference; coasting, the scroll turn and the lightning swap only with
 * prefers-reduced-motion: no-preference.
 */
export function attachMotion(host: SpinHost): SpinMotion {
  const { stage, flash, bolt, names, spin, draw } = host
  let moving = false
  // The swap timeline owns the spin until it ends: no drag, key or scroll may touch it.
  let busy = false
  let drag: Draggable | undefined
  let scroll: gsap.core.Tween | undefined
  const letters = (i: number) => names.querySelectorAll<HTMLElement>(`[data-name="${i}"] span`)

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
        // Half a turn away, the old name leaves, the 7 strikes across the stage; in the flash the
        // product and the name swap, then the new product turns to the front as its letters land.
        gsap.timeline({
          onComplete: () => {
            gsap.set(out, { clearProps: 'transform,opacity' })
            busy = false
            drag?.enable()
          },
        })
          .to(spin, { angle: '+=180', duration: 0.45, ease: 'power2.in', onUpdate: draw }, 0)
          .to(out, { yPercent: -30, opacity: 0, duration: 0.25, ease: 'power2.in', stagger: 0.01 }, 0.12)
          .fromTo(flash, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, ease: 'none' }, 0.35)
          .fromTo(bolt, { xPercent: -70, yPercent: -25, scale: 0.6, rotate: -12 }, { xPercent: 70, yPercent: 25, scale: 1.15, rotate: 6, duration: 0.55, ease: 'power3.out' }, 0.35)
          .call(() => {
            spin.angle = 180
            show()
          }, [], 0.5)
          .fromTo(letters(to), { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.02, immediateRender: false }, 0.5)
          .to(flash, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }, 0.6)
          .to(spin, { angle: 360, duration: 0.8, ease: 'power3.out', onUpdate: draw }, 0.6)
      })
    },

    revert() {
      ctx.revert()
    },
  }
}
