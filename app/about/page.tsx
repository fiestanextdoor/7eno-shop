import type { Metadata } from 'next'
import Link from 'next/link'
import { absoluteUrl, BASE_URL, BRAND, breadcrumbJsonLd } from '@/lib/seo'
import styles from '@/components/ui/TextPage/TextPage.module.css'

const DESCRIPTION =
  '7ENO spreek je uit als "Zeno". Het streetwearlabel van Abra Entertainment uit Eindhoven. Elk stuk wordt op bestelling gemaakt en verzonden vanuit de EU.'

export const metadata: Metadata = {
  title: 'Over 7ENO, uitgesproken als "Zeno"',
  description: DESCRIPTION,
  keywords: [
    'Zeno', 'Zeno merk', 'Zeno streetwear', 'Zeno kleding', '7ENO uitspraak',
    'how to pronounce 7ENO', 'what is 7ENO', 'Abra Entertainment', '7ENO Eindhoven',
    'Zeno Eindhoven', 'Nederlands streetwear merk',
  ],
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'Over 7ENO (Zeno) · Streetwear van Abra Entertainment',
    description: DESCRIPTION,
    url: absoluteUrl('/about'),
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Over 7ENO (Zeno)', description: DESCRIPTION },
}

export default function AboutPage() {
  const breadcrumbs = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Over ons', path: '/about' },
  ])

  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Over 7ENO (Zeno)',
    description: DESCRIPTION,
    url: absoluteUrl('/about'),
    isPartOf: { '@id': `${BASE_URL}/#website` },
    // Points at the Organization node in the site-wide graph so search engines
    // treat this page as the brand's own description of itself.
    mainEntity: { '@id': `${BASE_URL}/#organization` },
  }

  return (
    <main className={styles.page} lang="nl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <div className={styles.inner}>
        <header className={styles.hero} data-reveal="hero">
          <p className={styles.eyebrow}>Over ons</p>
          <h1 className={styles.title}>7ENO spreek je uit als &ldquo;Zeno&rdquo;</h1>
          <p className={styles.lead}>
            De 7 staat op de plek van de Z. Zocht je op Zeno en kwam je hier uit, dan zit je goed.
          </p>
          <div className={styles.ctaRow}>
            <Link href="/shop" className={styles.cta}>Naar de shop</Link>
          </div>
        </header>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Wie zit erachter</h2>
          <p className={styles.body}>
            7ENO is het kledinglabel van {BRAND.parent} uit Eindhoven.
          </p>
          <p className={styles.body}>
            Bestellingen, vragen en retouren komen binnen op één mailadres:{' '}
            <a href={`mailto:${BRAND.email}`} className={styles.link}>{BRAND.email}</a>. Daar
            antwoordt een mens.
          </p>
        </section>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Collectie</h2>
          <p className={styles.body}>
            <Link href="/collections/olympn-sport" className={styles.link}>OLYMPN Sport</Link>:
            hoodies in twee pasvormen, Oversized en Relaxed.
          </p>
        </section>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Gemaakt op bestelling</h2>
          <p className={styles.body}>
            Elk stuk wordt gemaakt nadat je het bestelt en verzonden vanuit de EU. De productie
            duurt twee tot vijf werkdagen. Daarna gaat het pakket naar de vervoerder.
          </p>
        </section>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Bedrijfsgegevens</h2>
          <div className={styles.facts}>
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
            <div className={styles.fact}>
              <span className={styles.factKey}>Contact</span>
              <span className={styles.factVal}>
                <a href={`mailto:${BRAND.email}`} className={styles.link}>{BRAND.email}</a>
              </span>
            </div>
          </div>
        </section>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Meer lezen</h2>
          <div className={styles.related}>
            <Link href="/size-guide" className={styles.relatedCard}>
              <span className={styles.relatedTitle}>Maattabel</span>
              <span className={styles.relatedNote}>Hoe de kleding valt en hoe je jezelf opmeet.</span>
            </Link>
            <Link href="/faq" className={styles.relatedCard}>
              <span className={styles.relatedTitle}>Veelgestelde vragen</span>
              <span className={styles.relatedNote}>Levertijd, retourneren en betaalmethoden.</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
