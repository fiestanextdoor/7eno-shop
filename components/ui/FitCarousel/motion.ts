import { gsap } from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { stepAngle } from './spin'

gsap.registerPlugin(Draggable, InertiaPlugin, ScrollTrigger)

/** Degrees per pixel dragged: a drag across a laptop card is about one turn. */
const DEG_PER_PX = 0.75

/** Point-symmetric, so the way back eases the same as the way there. */
export const HANDOVER_EASE = 'power2.inOut'

/**
 * The handover's score in seconds, about 1.25 s. The card swells into a room
 * over the whole section (until `full`), the products and busts change unseen
 * (`swap`), the room closes on the mirrored side (`close` to `shut`), then the
 * gaze line and the info come in (to `end`). The names shove each other inside
 * the room from `come` to `settle`.
 */
export const HANDOVER = {
  full: 0.34,
  swap: 0.47,
  close: 0.6,
  shut: 1,
  end: 1.25,
  come: 0.2,
  contact: 0.44,
  settle: 0.8,
} as const

/** What the carousel hands its motion layer. */
export interface SpinHost {
  /** The section's composition; every position below is measured against it. */
  root: HTMLElement
  /** The turnable picture: the drag starts here. */
  stage: HTMLElement
  /** The 4:5 card holding the stage; it travels through the room. */
  card: HTMLElement
  /** The cream room and its hard shadow, hidden at rest. */
  room: HTMLElement
  shadow: HTMLElement
  /** Holds the active product's [data-line] lines and its [data-gaze] line. */
  info: HTMLElement
  /** The control rail. */
  controls: HTMLElement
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

interface Box { l: number; t: number; w: number; h: number }

// Layout boxes, not painted ones: a transform on the element does not move them.
const box = (el: HTMLElement): Box => ({ l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
const inset = (b: Box, w: number, h: number) => `inset(${b.t}px ${w - b.l - b.w}px ${h - b.t - b.h}px ${b.l}px)`

/**
 * The incoming word slides up to the resting one, both travel on together,
 * then the resting one flies off while the incoming one settles. Measured from
 * the room's layout, so it holds at every width.
 */
function shove(timeline: gsap.core.Timeline, stay: HTMLElement | null, come: HTMLElement | null, width: number) {
  if (!stay || !come) return
  const [s, c] = [box(stay), box(come)]
  // About one capital of air between the two, so they never read as one word.
  const gap = 0.7 * (parseFloat(getComputedStyle(come).fontSize) || 0)
  const leftward = c.l > s.l
  const contact = leftward ? s.l + s.w + gap - c.l : s.l - gap - c.l - c.w
  const from = leftward ? width - c.l + 40 : -(c.l + c.w + 40)
  const push = (leftward ? -1 : 1) * width * 0.35
  const fly = leftward ? -(s.l + s.w + 40) : width - s.l + 40
  const { come: start, contact: touch, close, settle } = HANDOVER
  timeline
    .set(come, { x: from }, 0)
    .to(come, { x: contact, duration: touch - start }, start)
    .to(come, { x: contact + push, duration: close - touch }, touch)
    .to(stay, { x: push, duration: close - touch }, touch)
    .to(stay, { x: fly, duration: settle - close }, close)
    .to(come, { x: 0, duration: settle - close }, close)
}

/**
 * The carousel's motion, fetched only when the section comes near so GSAP
 * stays out of the page's first JavaScript. Dragging works with either motion
 * preference; coasting, the scroll turn and the handover only with
 * prefers-reduced-motion: no-preference.
 */
export function attachMotion(host: SpinHost): SpinMotion {
  const { root, stage, card, room, shadow, info, controls, spin, draw } = host
  let moving = false
  // The handover owns the spin until it ends: no drag, key or scroll may touch it.
  let busy = false
  let queued: (() => void) | null = null
  let drag: Draggable | undefined
  let scroll: gsap.core.Tween | undefined
  // The side each product showed when it was left, so it comes back the same way (the tee on its print).
  const rests = new Map<number, number>()
  const bust = (i: number) => root.querySelector<HTMLElement>(`[data-figure="${i}"] [data-bust]`)
  const word = (i: number, which: 'back' | 'front') => room.querySelector<HTMLElement>(`[data-product="${i}"][data-word="${which}"]`)
  const lines = () => [...info.querySelectorAll<HTMLElement>('[data-line]')]
  const gaze = () => info.querySelector<HTMLElement>('[data-gaze]')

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
      // The tee turns from front to back while the card scrolls into view, ending on the print.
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

        const { full, swap: change, close, shut, end } = HANDOVER
        const [width, height] = [root.clientWidth, root.clientHeight]
        const fromBox = box(card)
        const centre = (b: Box) => width / 2 - (b.l + b.w / 2)
        // Each bust steps out towards its own edge and the new one comes in from its edge.
        const nudge = width * 0.055
        const outward = (el: HTMLElement | null) => (el?.hasAttribute('data-mirrored') ? 1 : -1)
        const [oldBust, newBust] = [bust(from), bust(to)]
        const words = [word(from, 'back'), word(to, 'back'), word(from, 'front'), word(to, 'front')]
        const fromAngle = spin.angle
        const toAngle = rests.get(to) ?? 0
        const moved: (HTMLElement | null)[] = [room, shadow, card, oldBust, newBust, controls, ...words]

        const settle = () => {
          gsap.set([...moved, ...lines(), gaze()].filter(Boolean), { clearProps: 'transform,opacity,visibility,clipPath' })
          root.removeAttribute('data-handover')
          spin.angle = toAngle
          draw()
          busy = false
          drag?.enable()
          const next = queued
          queued = null
          next?.()
        }

        // The card's own shadow gives way to the room's, which grows and fades with it.
        root.setAttribute('data-handover', '')
        gsap.set([room, shadow], { autoAlpha: 1, clipPath: inset(fromBox, width, height) })

        const timeline = gsap.timeline({ defaults: { ease: HANDOVER_EASE }, onComplete: settle })
        timeline
          .to(room, { clipPath: 'inset(0px 0px 0px 0px)', duration: full }, 0)
          .to(shadow, { autoAlpha: 0, duration: 0.06, ease: 'none' }, 0)
          .to(card, { x: centre(fromBox), duration: full - 0.04 }, 0.04)
          .to(oldBust, { x: outward(oldBust) * nudge, duration: full }, 0)
          .to(gaze(), { scaleX: 0, duration: 0.2 }, 0)
          .to(lines(), { autoAlpha: 0, duration: 0.15 }, 0)
          .to(controls, { autoAlpha: 0, duration: 0.08 }, full)
          // The old product turns onto its narrow side while the room fills.
          .to(spin, { angle: fromAngle + 90, duration: change - 0.1, ease: 'power2.in', onUpdate: draw }, 0.1)
        shove(timeline, words[0], words[1], width)
        shove(timeline, words[2], words[3], width)

        // Behind the full room: the new product, its bust and its layout, then the room closes around it.
        timeline.call(() => {
          show()
          spin.angle = toAngle - 90
          draw()
          const toBox = box(card)
          const [freshGaze, fresh] = [gaze(), lines()]
          gsap.set(card, { x: centre(toBox) })
          gsap.set(newBust, { x: outward(newBust) * nudge })
          gsap.set(freshGaze, { scaleX: 0 })
          gsap.set(fresh, { autoAlpha: 0 })
          timeline
            .to(spin, { angle: toAngle, duration: shut - change, ease: 'power2.out', onUpdate: draw }, change)
            .to(room, { clipPath: inset(toBox, width, height), duration: shut - close }, close)
            .to(card, { x: 0, duration: shut - close }, close)
            .to(newBust, { x: 0, duration: shut - close }, close)
            .set(shadow, { clipPath: inset(toBox, width, height) }, shut - 0.06)
            .to(shadow, { autoAlpha: 1, duration: 0.06, ease: 'none' }, shut - 0.06)
            .to(controls, { autoAlpha: 1, duration: 0.08 }, shut - 0.08)
            .to(freshGaze, { scaleX: 1, duration: end - shut }, shut)
            .to(fresh, { autoAlpha: 1, duration: end - shut }, shut)
        }, [], change)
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
