'use client'

import { useEffect } from 'react'

/**
 * Tells the header when the page has scrolled past the hero: it sets
 * data-past-hero on <html>, which turns the see-through header crimson again
 * (SiteHeader.module.css). Renders nothing.
 */
export default function HeroWatch() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('[data-overlay-hero]')
    if (!hero) return
    const root = document.documentElement
    const update = () => {
      // Switch once only a header's height of the hero is left: a jump to the
      // section below it (#shop) stops exactly there, and must get the crimson header.
      const header = document.querySelector<HTMLElement>('header')?.offsetHeight ?? 0
      root.toggleAttribute('data-past-hero', window.scrollY > hero.offsetTop + hero.offsetHeight - header - 8)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      root.removeAttribute('data-past-hero')
    }
  }, [])

  return null
}
