import Link from 'next/link'
import { currentTimeMs } from '@/lib/drops'
import { notFoundLinks } from '@/lib/not-found'
import { buttonClasses } from '@/components/ui/Button/Button'
import styles from './not-found.module.css'

export default function NotFound() {
  const links = notFoundLinks(currentTimeMs())
  return (
    <main className={styles.page} lang="nl">
      <div className={styles.inner}>
        <h1 className={styles.code}>404</h1>
        <p className={styles.text}>Deze pagina bestaat niet.</p>
        <nav aria-label="Verder naar">
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={buttonClasses('ghost', 'md')}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  )
}
