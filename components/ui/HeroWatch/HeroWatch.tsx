'use client'

import { useEffect } from 'react'

/**
 * Tells the header when three quarters of the hero have scrolled by: it sets
 * data-past-hero on <html>. Until then the header scrolls away with the hero;
 * from then on it slides in from the top and stays (AppShell.module.css).
 * Renders nothing.
 */
export default function HeroWatch() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('[data-overlay-hero]')
    if (!hero) return
    const root = document.documentElement
    const update = () => {
      root.toggleAttribute('data-past-hero', window.scrollY > hero.offsetTop + hero.offsetHeight * 0.75)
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
