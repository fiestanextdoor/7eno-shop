import Link from 'next/link'
import { LogoWordmark } from '@/components/Logo/Logo'
import { InstagramGlyph, TikTokGlyph } from '@/components/ui/SocialGlyphs/SocialGlyphs'
import WaitlistForm from '@/components/ui/WaitlistForm/WaitlistForm'
import { HELP_NAV, LEGAL_NAV, type NavItem } from '@/lib/nav'
import { INSTAGRAM_URL, TIKTOK_URL } from '@/lib/social'
import styles from './SiteFooter.module.css'

export interface SiteFooterProps {
  nav: NavItem[]
}

function FooterLink({ item }: { item: NavItem }) {
  if (item.external) {
    return <a href={item.href} className={styles.link}>{item.label}</a>
  }
  return <Link href={item.href} className={styles.link}>{item.label}</Link>
}

export default function SiteFooter({ nav }: SiteFooterProps) {
  return (
    <footer className={styles.footer} data-ground="dark" lang="nl">
      <div className={styles.grid}>
        <div className={styles.brand}>
          <div className={styles.wordmark}>
            <LogoWordmark variant="varsity" height={48} />
          </div>
          <ul className={styles.socials}>
            <li>
              <a href={INSTAGRAM_URL} className={styles.social} target="_blank" rel="noopener noreferrer" aria-label="7ENO op Instagram">
                <InstagramGlyph />
              </a>
            </li>
            <li>
              <a href={TIKTOK_URL} className={styles.social} target="_blank" rel="noopener noreferrer" aria-label="7ENO op TikTok">
                <TikTokGlyph />
              </a>
            </li>
          </ul>
        </div>
        <nav className={styles.col} aria-label="Shop">
          <p className={styles.colTitle}>Shop</p>
          <ul className={styles.list}>
            {nav.map((item) => (
              <li key={item.href}><FooterLink item={item} /></li>
            ))}
          </ul>
        </nav>
        <nav className={styles.col} aria-label="Hulp">
          <p className={styles.colTitle}>Hulp</p>
          <ul className={styles.list}>
            {HELP_NAV.map((item) => (
              <li key={item.href}><FooterLink item={item} /></li>
            ))}
          </ul>
        </nav>
        <div className={styles.col}>
          <p className={styles.colTitle}>Mail bij een nieuwe drop</p>
          <WaitlistForm compact />
        </div>
      </div>
      <div className={styles.bottom}>
        <p className={styles.legal}>© 2026 7ENO</p>
        <p className={styles.legalLinks}>
          {LEGAL_NAV.map((item, i) => (
            <span key={item.href}>
              {i > 0 && ' & '}
              <FooterLink item={item} />
            </span>
          ))}
        </p>
      </div>
    </footer>
  )
}
