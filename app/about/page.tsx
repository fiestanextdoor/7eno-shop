import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { MODEL_DUNE } from '@/lib/brand'
import { absoluteUrl, BASE_URL, BRAND, breadcrumbJsonLd } from '@/lib/seo'
import styles from './about.module.css'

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
        <h1 className={styles.title}>Over 7ENO</h1>

        <div className={styles.pair}>
          <div className={styles.photo}>
            <Image src="/brand/ad-pistachio-hero.jpg" alt="Model in de Oversized hoodie in Pistachio" fill sizes="(min-width: 1024px) 490px, 50vw" loading="eager" />
          </div>
          <div className={styles.photo}>
            <Image src={MODEL_DUNE.src} alt="Model in de Relaxed hoodie in Dune" fill sizes="(min-width: 1024px) 490px, 50vw" loading="eager" />
          </div>
        </div>

        <div className={styles.columns}>
          <div className={styles.column}>
            <section className={styles.block}>
              <h2 className={styles.heading}>De naam</h2>
              <p>
                7ENO spreek je uit als &ldquo;Zeno&rdquo;. De 7 staat op de plek van de Z. Zocht je op Zeno en
                kwam je hier uit, dan zit je goed.
              </p>
            </section>
            <div className={styles.photo} data-piece="">
              <Image src="/drops/olympn-sport/rose-red.webp" alt="Oversized hoodie in Rose Red" fill sizes="(min-width: 768px) 400px, 100vw" />
            </div>
            <section className={styles.block}>
              <h2 className={styles.heading}>Gemaakt op bestelling</h2>
              <p>
                Elk stuk wordt gemaakt nadat je het bestelt en verzonden vanuit de EU. De productie duurt twee
                tot vijf werkdagen. Daarna gaat het pakket naar de vervoerder.
              </p>
            </section>
          </div>

          <div className={styles.column}>
            <section className={styles.block}>
              <h2 className={styles.heading}>Wie zit erachter</h2>
              <p>7ENO is het kledinglabel van {BRAND.parent} uit {BRAND.address.city}.</p>
              <p>
                Bestellingen, vragen en retouren komen binnen op één mailadres:{' '}
                <a href={`mailto:${BRAND.email}`} className={styles.link}>{BRAND.email}</a>.
              </p>
            </section>
            <div className={styles.photo} data-piece="">
              <Image src="/drops/olympn-sport/maritime.webp" alt="Relaxed hoodie in Maritime" fill sizes="(min-width: 768px) 400px, 100vw" />
            </div>
            <section className={styles.block}>
              <h2 className={styles.heading}>De collectie</h2>
              <p>
                <Link href="/#shop" className={styles.link}>OLYMPN Sport</Link>: hoodies in twee pasvormen,
                Oversized en Relaxed, elk in vier kleuren.
              </p>
              <p>
                <Link href="/size-guide" className={styles.link}>Maattabel</Link>
                {' · '}
                <Link href="/faq" className={styles.link}>Veelgestelde vragen</Link>
              </p>
            </section>
          </div>
        </div>

        <section className={styles.details} aria-labelledby="about-details">
          <h2 id="about-details" className={styles.detailsTitle}>Bedrijfsgegevens</h2>
          <dl className={styles.facts}>
            <div>
              <dt>Bedrijf</dt>
              <dd>7ENO by {BRAND.parent}</dd>
            </div>
            <div>
              <dt>Adres</dt>
              <dd>
                {BRAND.address.street}<br />
                {BRAND.address.postalCode} {BRAND.address.city}
              </dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd><a href={`mailto:${BRAND.email}`} className={styles.link}>{BRAND.email}</a></dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  )
}
