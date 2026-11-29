'use client'

import { useEffect, useRef } from 'react'

interface LoopVideoProps {
  src: string
  poster: string
  label: string
  className?: string
}

/**
 * A silent campaign loop. It plays only while it is in view, so a panel off
 * screen costs no data, and never when motion is reduced or data saving is
 * on. The poster stays in those cases.
 */
export default function LoopVideo({ src, poster, label, className }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video || typeof IntersectionObserver !== 'function' || typeof window.matchMedia !== 'function') return
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
    if (saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play()?.catch(() => undefined)
      else video.pause()
    }, { threshold: 0.25 })
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <video ref={ref} className={className} poster={poster} preload="none" muted loop playsInline aria-label={label}>
      <source src={src} type="video/mp4" />
    </video>
  )
}
