import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * [data-reveal] blocks rise into place as they enter the screen, tied to the
 * scroll position, only with prefers-reduced-motion: no-preference. Returns
 * the clean-up.
 */
export function startReveals(): () => void {
  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((block) => {
      // Already on the screen when the script arrives: it stays as painted.
      if (block.getBoundingClientRect().top < window.innerHeight) return
      // Opacity, not visibility: a block still on its way in stays reachable with the keyboard.
      gsap.from(block, {
        y: 40,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: block, start: 'top bottom', end: '60% bottom', scrub: true },
      })
    })
  })
  return () => mm.revert()
}
