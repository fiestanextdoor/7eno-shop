'use client'

import { useEffect } from 'react'

/**
 * Tells the header when three quarters of the hero have scrolled by: it sets
 * data-past-hero on <html>. Until then the header scrolls away with the hero;
 * from then on it slides in from the top and stays (AppShell.module.css).
 * Renders nothing.
 */
/** As long as the header's way out (chrome-out in AppShell.module.css). */
const LEAVE_MS = 300

export default function HeroWatch() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('[data-overlay-hero]')
    if (!hero) return
    const root = document.documentElement
    let leaving: ReturnType<typeof setTimeout> | undefined
    const update = () => {
      const past = window.scrollY > hero.offsetTop + hero.offsetHeight * 0.75
      if (past) {
        clearTimeout(leaving)
        leaving = undefined
        root.removeAttribute('data-hero-leaving')
        root.setAttribute('data-past-hero', '')
      } else if (root.hasAttribute('data-past-hero') && leaving === undefined) {
        // On the way back up the fixed header slides out first, then gives way to the one in the hero.
        root.setAttribute('data-hero-leaving', '')
        leaving = setTimeout(() => {
          leaving = undefined
          root.removeAttribute('data-hero-leaving')
          root.removeAttribute('data-past-hero')
        }, LEAVE_MS)
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      clearTimeout(leaving)
      root.removeAttribute('data-hero-leaving')
      root.removeAttribute('data-past-hero')
    }
  }, [])

  return null
}
