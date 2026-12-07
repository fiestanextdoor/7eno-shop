import type { Metadata } from 'next'
import styles from './coming-soon.module.css'

export const metadata: Metadata = {
  title: '7ENO',
  robots: { index: false, follow: false },
}

export default function ComingSoonPage() {
  return (
    <main className={styles.page}>
      {/* Muted is required for autoplay; controls let visitors pause or unmute. */}
      <video
        className={styles.video}
        src="/7eno-lock.mp4"
        autoPlay
        muted
        loop
        playsInline
        controls
        aria-label="7ENO video"
      />
    </main>
  )
}
