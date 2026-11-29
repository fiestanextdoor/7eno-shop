'use client'

import { useEffect, useRef } from 'react'

interface LoopVideoProps {
  src: string
  poster: string
  label: string
  className?: string
}

/** A silent campaign loop behind the hero. The poster stays when motion is reduced or the browser refuses to play. */
export default function LoopVideo({ src, poster, label, className }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video || typeof window.matchMedia !== 'function') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    video.play()?.catch(() => undefined)
  }, [])

  return (
    <video ref={ref} className={className} poster={poster} preload="metadata" muted loop playsInline aria-label={label}>
      <source src={src} type="video/mp4" />
    </video>
  )
}
