'use client'

import { useState } from 'react'
import { PAUSED_ATTR } from './LoopVideo'

/** One button that stops and restarts every video in the hero (moving pictures must be pausable). */
export default function HeroPause({ className }: { className?: string }) {
  const [paused, setPaused] = useState(false)

  function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    const hero = event.currentTarget.closest('[data-overlay-hero]')
    if (!hero) return
    const next = !paused
    hero.toggleAttribute(PAUSED_ATTR, next)
    for (const video of hero.querySelectorAll('video')) {
      const box = video.getBoundingClientRect()
      const inView = box.right > 0 && box.left < window.innerWidth && box.bottom > 0 && box.top < window.innerHeight
      if (next || !inView) video.pause()
      else video.play()?.catch(() => undefined)
    }
    setPaused(next)
  }

  return (
    <button type="button" className={className} onClick={toggle} aria-pressed={paused} aria-label="Video's pauzeren">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M3 1l10 6-10 6z" /> : <path d="M2 1h4v12H2zM8 1h4v12H8z" />}
      </svg>
    </button>
  )
}
