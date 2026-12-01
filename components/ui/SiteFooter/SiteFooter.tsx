import Link from 'next/link'
import { LogoBadge } from '@/components/Logo/Logo'
import { HELP_NAV, LEGAL_NAV, SHOP_NAV, type NavItem } from '@/lib/nav'
import { BRAND } from '@/lib/seo'
import { INSTAGRAM_URL, TIKTOK_URL } from '@/lib/social'
import styles from './SiteFooter.module.css'

const SOCIAL_NAV: NavItem[] = [
  { label: 'Instagram', href: INSTAGRAM_URL, external: true },
  { label: 'TikTok', href: TIKTOK_URL, external: true },
]

function FooterLink({ item }: { item: NavItem }) {
  if (item.external) {
    return <a href={item.href} className={styles.link} target="_blank" rel="noopener noreferrer">{item.label}</a>
  }
  return <Link href={item.href} className={styles.link}>{item.label}</Link>
}

function Column({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <nav className={styles.col} aria-label={title}>
      <p className={styles.colTitle}>{title}</p>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.label}><FooterLink item={item} /></li>
        ))}
      </ul>
    </nav>
  )
}

export default function SiteFooter() {
  return (
    <footer className={styles.footer} data-ground="dark" lang="nl">
      <div className={styles.grid}>
        <div className={styles.brand}>
          <LogoBadge variant="varsity" size={72} />
          <p className={styles.about}>
            7ENO (Zeno) is het kledinglabel van {BRAND.parent}. {BRAND.address.street}, {BRAND.address.city}.
          </p>
        </div>
        <Column title="Shop" items={SHOP_NAV} />
        <Column title="Hulp" items={HELP_NAV} />
        <Column title="Volg ons" items={SOCIAL_NAV} />
      </div>
      <div className={styles.bottom}>
        <p>© 2026 7ENO</p>
        <p>
          {LEGAL_NAV.map((item, i) => (
            <span key={item.href}>
              {i > 0 && ' · '}
              <FooterLink item={item} />
            </span>
          ))}
        </p>
      </div>
    </footer>
  )
}
