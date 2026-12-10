import { gsap } from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { stepAngle } from './spin'

gsap.registerPlugin(Draggable, InertiaPlugin, ScrollTrigger)

/** Degrees per pixel dragged: a drag across a laptop stage is about one turn. */
const DEG_PER_PX = 0.75

/**
 * One family of ease for the swap, so the block moves as one push: what leaves
 * speeds up (OUT), what arrives slows down into place (IN), the product turns
 * through both (TURN).
 */
export const SWAP_EASE = { out: 'power2.in', in: 'power3.out', turn: 'power2.inOut' } as const

/** How far the title travels with the block, in px. */
const HEAD_SHIFT = 160

/**
 * The swap's score in seconds ([start, duration, stagger]), about 1.9 s.
 * Everything overlaps; the product is never covered and there is always text or an angel.
 * - The new angel sets off from the far edge almost at once and slows into its place
 *   while the old one, still in view, speeds up and leaves through the near edge.
 * - The product turns half a turn and changes while it stands edge on (at `change`).
 * - The title and the lines go one by one, and the new ones arrive while the last old ones still leave.
 */
export const SWAP = {
  angelOut: [0, 1.1],
  angelIn: [0.15, 1.7],
  turn: [0, 1.2],
  change: 0.6,
  headOut: [0, 0.4, 0.08],
  headIn: [0.45, 0.9, 0.08],
  linesOut: [0, 0.4, 0.04],
  linesIn: [0.6, 1, 0.06],
} as const

/** What the carousel hands its motion layer. */
export interface SpinHost {
  stage: HTMLElement
  /** The section's title block; its [data-head-line] elements move with a swap. */
  head: HTMLElement | null
  /** Holds one [data-angel="i"] figure per product, each on its own side of the stage. */
  angels: HTMLElement
  /** Holds the active product's [data-line] lines: name words, price or status, sizes, button. */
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

/** The nearest picture's angle within one turn: where a product rests. */
const rest = (angle: number) => ((Math.round(angle / 10) * 10) % 360 + 360) % 360

/**
 * The carousel's motion, fetched only when the section comes near so GSAP
 * stays out of the page's first JavaScript. Dragging works with either motion
 * preference; coasting, the scroll turn and the moving swap only with
 * prefers-reduced-motion: no-preference.
 */
export function attachMotion(host: SpinHost): SpinMotion {
  const { stage, head, angels, info, spin, draw } = host
  let moving = false
  // The swap timeline owns the spin until it ends: no drag, key or scroll may touch it.
  let busy = false
  let queued: (() => void) | null = null
  let drag: Draggable | undefined
  let scroll: gsap.core.Tween | undefined
  // The side each product showed when it was left, so it comes back the same way (the tee on its print).
  const rests = new Map<number, number>()
  const angel = (i: number) => angels.querySelector<HTMLElement>(`[data-angel="${i}"]`)
  const lines = () => [...info.querySelectorAll<HTMLElement>('[data-line]')]
  const headLines = () => (head ? [...head.querySelectorAll<HTMLElement>('[data-head-line]')] : [])

  // The visitor took over: scroll no longer turns the product. Killing the scroll trigger sets the
  // angle back to where its tween began, so the angle the visitor sees is put back.
  const takeOver = () => {
    const seen = spin.angle
    scroll?.scrollTrigger?.kill()
    scroll?.kill()
    scroll = undefined
    gsap.killTweensOf(spin)
    spin.angle = seen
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
        rests.set(from, rest(spin.angle))
        if (!moving) {
          spin.angle = rests.get(to) ?? 0
          show()
          return
        }
        busy = true
        drag?.tween?.kill()
        drag?.disable()

        const [oldAngel, newAngel] = [angel(from), angel(to)]
        const outHead = headLines()
        // The way the block moves (-1 left, 1 right): towards the side the old angel stood on, so it
        // leaves through that edge and the new angel comes in through the other.
        const push = newAngel?.hasAttribute('data-mirrored') ? -1 : 1
        const edges = (angels.closest('section') ?? document.body).getBoundingClientRect()
        const beyond = (el: HTMLElement | null, way: number) => {
          if (!el) return 0
          const box = el.getBoundingClientRect()
          return way < 0 ? edges.left - box.right - 40 : edges.right - box.left + 40
        }
        const exitX = beyond(oldAngel, push)
        const entryX = beyond(newAngel, -push)
        const fromAngle = spin.angle
        const toAngle = rests.get(to) ?? 0
        const turner = { t: 0 }
        let changed = false

        const settle = () => {
          gsap.set([oldAngel, newAngel, info, ...lines(), ...outHead], { clearProps: 'transform,opacity,visibility,pointerEvents' })
          spin.angle = toAngle
          draw()
          busy = false
          drag?.enable()
          const next = queued
          queued = null
          next?.()
        }

        // The old lines may not be clicked while they leave.
        gsap.set(info, { pointerEvents: 'none' })
        // Both angels at full strength the whole way; the new one waits beyond the far edge, where the section cuts it off.
        gsap.set(oldAngel, { autoAlpha: 1 })
        gsap.set(newAngel, { autoAlpha: 1, x: entryX, rotate: -8 * push })

        const timeline = gsap.timeline({ defaults: { ease: SWAP_EASE.in }, onComplete: settle })
        timeline
          .to(outHead, { x: HEAD_SHIFT * push, autoAlpha: 0, duration: SWAP.headOut[1], stagger: SWAP.headOut[2], ease: SWAP_EASE.out }, SWAP.headOut[0])
          .to(lines(), { y: -28, autoAlpha: 0, duration: SWAP.linesOut[1], stagger: SWAP.linesOut[2], ease: SWAP_EASE.out }, SWAP.linesOut[0])
          // Half a turn in one eased sweep: a quarter on the old product, a quarter on the new.
          .to(turner, {
            t: 1,
            duration: SWAP.turn[1],
            ease: SWAP_EASE.turn,
            onUpdate() {
              spin.angle = changed ? toAngle - 90 + 180 * (turner.t - 0.5) : fromAngle + 180 * turner.t
              draw()
            },
          }, SWAP.turn[0])
          .call(() => {
            changed = true
            show()
            spin.angle = toAngle - 90 + 180 * Math.max(0, turner.t - 0.5)
            draw()
            const fresh = lines()
            gsap.set(fresh, { y: 28, autoAlpha: 0 })
            timeline.to(fresh, { y: 0, autoAlpha: 1, duration: SWAP.linesIn[1], stagger: SWAP.linesIn[2] }, SWAP.linesIn[0])
          }, [], SWAP.change)
          .fromTo(outHead, { x: -HEAD_SHIFT * push, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: SWAP.headIn[1], stagger: SWAP.headIn[2], immediateRender: false }, SWAP.headIn[0])
        if (oldAngel) timeline.to(oldAngel, { x: exitX, rotate: 8 * push, duration: SWAP.angelOut[1], ease: SWAP_EASE.out }, SWAP.angelOut[0])
        if (newAngel) timeline.to(newAngel, { x: 0, rotate: 0, duration: SWAP.angelIn[1] }, SWAP.angelIn[0])
      })
    },

    busy: () => busy,

    whenIdle(run) {
      queued = run
    },

    revert() {
      queued = null
      ctx.revert()
    },
  }
}
