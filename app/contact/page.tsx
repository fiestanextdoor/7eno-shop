import type { Metadata } from 'next'
import Link from 'next/link'
import { absoluteUrl, BASE_URL, BRAND, breadcrumbJsonLd } from '@/lib/seo'
import { buttonClasses } from '@/components/ui/Button/Button'
import styles from '@/components/ui/TextPage/TextPage.module.css'

const DESCRIPTION =
  'Vragen over een bestelling, een maat of een retour? Mail 7ENO (Zeno) van Abra Entertainment, Eindhoven. Eén mailadres, een mens antwoordt.'

export const metadata: Metadata = {
  title: 'Contact',
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact 7ENO (Zeno)',
    description: DESCRIPTION,
    url: absoluteUrl('/contact'),
    type: 'website',
  },
  twitter: { card: 'summary', title: 'Contact 7ENO (Zeno)', description: DESCRIPTION },
}

export default function ContactPage() {
  const breadcrumbs = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Contact', path: '/contact' },
  ])

  const contactJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact 7ENO (Zeno)',
    description: DESCRIPTION,
    url: absoluteUrl('/contact'),
    isPartOf: { '@id': `${BASE_URL}/#website` },
    mainEntity: { '@id': `${BASE_URL}/#organization` },
  }

  return (
    <main className={styles.page} lang="nl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <div className={styles.inner}>
        <header className={styles.hero} data-reveal="hero">
          <h1 className={styles.title}>Contact</h1>
          <p className={styles.lead}>
            Bestellingen, maten, retouren, samenwerkingen: alles komt binnen op één mailadres. Een
            mens antwoordt, meestal binnen één werkdag.
          </p>
          <div className={styles.ctaRow}>
            <a href={`mailto:${BRAND.email}`} className={buttonClasses('primary', 'lg')}>Mail {BRAND.email}</a>
            <Link href="/faq" className={buttonClasses('ghost', 'lg')}>Veelgestelde vragen</Link>
          </div>
        </header>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Over een bestelling</h2>
          <p className={styles.body}>
            Vermeld je bestelnummer. Dat staat in de bevestigingsmail. Elk stuk wordt gemaakt nadat
            je het bestelt. De productie duurt twee tot vijf werkdagen, daarna gaat het pakket naar
            de vervoerder.
          </p>
          <p className={styles.body}>
            Iets terugsturen? Op de{' '}
            <Link href="/returns" className={styles.link}>retourpagina</Link> staat de termijn van
            14 dagen en hoe je een retour aanmeldt.
          </p>
        </section>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Gegevens</h2>
          <div className={styles.facts}>
            <div className={styles.fact}>
              <span className={styles.factKey}>E-mail</span>
              <span className={styles.factVal}>
                <a href={`mailto:${BRAND.email}`} className={styles.link}>{BRAND.email}</a>
              </span>
            </div>
            <div className={styles.fact}>
              <span className={styles.factKey}>Bedrijf</span>
              <span className={styles.factVal}>7ENO by {BRAND.parent}</span>
            </div>
            <div className={styles.fact}>
              <span className={styles.factKey}>Adres</span>
              <span className={styles.factVal}>
                {BRAND.address.street}<br />
                {BRAND.address.postalCode} {BRAND.address.city}
              </span>
            </div>
          </div>
        </section>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Meer lezen</h2>
          <div className={styles.related}>
            <Link href="/faq" className={styles.relatedCard}>
              <span className={styles.relatedTitle}>Veelgestelde vragen</span>
              <span className={styles.relatedNote}>Levertijd, retourneren en betaalmethoden.</span>
            </Link>
            <Link href="/size-guide" className={styles.relatedCard}>
              <span className={styles.relatedTitle}>Maattabel</span>
              <span className={styles.relatedNote}>Hoe de kleding valt en hoe je jezelf opmeet.</span>
            </Link>
            <Link href="/about" className={styles.relatedCard}>
              <span className={styles.relatedTitle}>Over 7ENO</span>
              <span className={styles.relatedNote}>Wie er achter 7ENO zit.</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
