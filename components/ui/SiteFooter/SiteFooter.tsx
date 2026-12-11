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

const Z_TOP = 'M41 1170L737 357L537 357C480 357 416 400 416 613L66 613L66 27L1450 27L1450 357L754 1170Z'
const Z_FOOT = 'M41 1170L979 1170C1060 1170 1100 1100 1100 914L1450 914L1450 1500L41 1500Z'
const BOLT = '1150,60 1260,60 826,760 936,760 638,1240 528,1240 783,830 673,830'

/**
 * How you say the name, across the footer: ZENO in Ultra, crimson with a cream
 * line on an obsidian keyline. The Z is drawn as the 7 of the mark with a foot
 * under it, the lightning through it. Decoration: the line under it says the same in words.
 */
function Headword() {
  return (
    <p className={styles.word} aria-hidden="true">
      <span className={styles.z}>
        <svg viewBox="0 0 1491 1500">
          <path fill="var(--c-brand)" stroke="var(--c-obsidian)" strokeWidth="80" d={Z_TOP} />
          <path fill="var(--c-brand)" stroke="var(--c-obsidian)" strokeWidth="54" d={Z_FOOT} />
          <path fill="none" stroke="var(--c-cream)" strokeWidth="44" d={Z_TOP} />
          <path fill="none" stroke="var(--c-cream)" strokeWidth="18" d={Z_FOOT} />
          <polygon fill="var(--c-brand)" stroke="var(--c-obsidian)" strokeWidth="54" points={BOLT} />
          <polygon fill="var(--c-brand)" stroke="var(--c-cream)" strokeWidth="18" points={BOLT} />
        </svg>
      </span>
      <span className={styles.eno}>
        ENO
        <span className={styles.fill}>ENO</span>
        <span className={styles.key}>ENO</span>
      </span>
    </p>
  )
}

export default function SiteFooter() {
  return (
    <footer className={styles.footer} lang="nl">
      <div className={styles.head}>
        <Headword />
      </div>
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
