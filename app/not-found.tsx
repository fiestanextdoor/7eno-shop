import Link from 'next/link'
import { currentTimeMs } from '@/lib/drops'
import { notFoundLinks } from '@/lib/not-found'
import styles from './not-found.module.css'

export default function NotFound() {
  // Olympian and the archive are no longer offered here; lib/not-found still lists them.
  const links = notFoundLinks(currentTimeMs()).filter(
    (link) => link.href !== '/collections/olympian' && link.href !== '/archive',
  )
  return (
    <main className={styles.page} lang="nl">
      <div className={styles.inner}>
        <h1 className={styles.code}>404</h1>
        <p className={styles.text}>Deze pagina bestaat niet.</p>
        <nav aria-label="Verder naar">
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={styles.link}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  )
}
