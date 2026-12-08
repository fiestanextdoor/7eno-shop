'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** Later than this after the page started, the visitor has already seen the hero: no replay. */
const INTRO_LATEST_MS = 1500

/**
 * The homepage's motion, only with prefers-reduced-motion: no-preference.
 * The hero intro moves the wordmark and the model, never their opacity: both
 * are painted by the server at once, so the LCP picture is not held back.
 * [data-reveal] blocks rise into place as they enter the screen, tied to the
 * scroll position. Without a script everything simply stands. Renders nothing.
 */
export default function HomeMotion() {
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      if (window.scrollY === 0 && performance.now() < INTRO_LATEST_MS) {
        // clearProps hands the transform back to the CSS, which centres the model with a percentage.
        gsap.timeline({ defaults: { ease: 'expo.out', clearProps: 'transform' } })
          .from('[data-intro="letter"]', { yPercent: 35, scale: 0.92, duration: 0.6 }, 0)
          .from('[data-intro="model"]', { yPercent: 9, duration: 0.9 }, 0)
          .from('[data-intro="buttons"]', { y: 40, opacity: 0, duration: 0.5, clearProps: 'transform,opacity' }, 0.4)
      }

      // Opacity, not visibility: a block still on its way in stays reachable with the keyboard.
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((block) => {
        gsap.from(block, {
          y: 40,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: block, start: 'top bottom', end: '60% bottom', scrub: true },
        })
      })
    })
  })
  return null
}
