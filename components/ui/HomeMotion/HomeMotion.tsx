'use client'

import { useEffect } from 'react'

/**
 * The homepage's scroll reveals. GSAP is fetched after hydration, so it stays
 * out of the page's first JavaScript; without a script everything simply
 * stands. The hero's load-in is CSS (page.module.css). Renders nothing.
 */
export default function HomeMotion() {
  useEffect(() => {
    let stop: (() => void) | undefined
    let gone = false
    import('./reveals').then(({ startReveals }) => {
      if (!gone) stop = startReveals()
    })
    return () => {
      gone = true
      stop?.()
    }
  }, [])
  return null
}
