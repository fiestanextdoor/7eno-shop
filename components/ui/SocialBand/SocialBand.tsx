import Image from 'next/image'
import { buttonClasses } from '@/components/ui/Button/Button'
import { InstagramGlyph, TikTokGlyph } from '@/components/ui/SocialGlyphs/SocialGlyphs'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, TIKTOK_HANDLE, TIKTOK_URL, type SocialPost } from '@/lib/social'
import styles from './SocialBand.module.css'

export interface SocialBandProps {
  posts: SocialPost[]
}

function PlayGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M3 1.5v11l9-5.5z" fill="currentColor" />
    </svg>
  )
}

/** Navy band: follow buttons for Instagram and TikTok, and the newest posts. */
export default function SocialBand({ posts }: SocialBandProps) {
  return (
    <section className={styles.band} data-band="social" data-ground="dark" aria-labelledby="social-band-title">
      <div className={styles.inner}>
        <div className={styles.head} data-reveal="up">
          <h2 id="social-band-title" className={styles.title}>Volg 7ENO</h2>
          <p className={styles.text}>
            Nieuwe drops zie je het eerst op Instagram en TikTok.
          </p>
          <div className={styles.buttons}>
            <a href={INSTAGRAM_URL} className={buttonClasses('accent', 'lg')} target="_blank" rel="noopener noreferrer">
              <InstagramGlyph />
              @{INSTAGRAM_HANDLE}
            </a>
            <a href={TIKTOK_URL} className={buttonClasses('ghost', 'lg')} target="_blank" rel="noopener noreferrer">
              <TikTokGlyph />
              @{TIKTOK_HANDLE}
            </a>
          </div>
        </div>
        {posts.length > 0 && (
          <ul className={styles.grid} data-reveal="stagger" aria-label="Laatste posts op Instagram">
            {posts.map((post) => (
              <li key={post.id} className={styles.cell}>
                {/* Square, like the profile grid: every post shows the same size. */}
                <a href={post.permalink} className={styles.post} target="_blank" rel="noopener noreferrer">
                  <Image src={post.image} alt={post.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className={styles.image} />
                  {post.kind === 'video' && (
                    <span className={styles.badge}>
                      <PlayGlyph />
                      Reel
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
