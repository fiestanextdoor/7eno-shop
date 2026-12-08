import type { Metadata } from 'next'
import Link from 'next/link'
import Accordion from '@/components/ui/Accordion/Accordion'
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd } from '@/lib/seo'
import { buttonClasses } from '@/components/ui/Button/Button'
import styles from '@/components/ui/TextPage/TextPage.module.css'

const DESCRIPTION =
  'Antwoorden over bestellen bij 7ENO (Zeno): betalen met iDEAL, levertijd van op bestelling gemaakte kleding, verzendkosten, 14 dagen retourneren en maten.'

export const metadata: Metadata = {
  title: 'Veelgestelde vragen: bestellen, levering en retourneren',
  description: DESCRIPTION,
  keywords: [
    '7ENO FAQ', 'Zeno FAQ', 'verzendkosten', 'levertijd', 'retourneren', 'iDEAL betalen',
    'bestellen 7ENO', 'wanneer geleverd', 'print on demand levertijd',
  ],
  alternates: { canonical: '/faq' },
  openGraph: {
    title: 'Veelgestelde vragen · 7ENO (Zeno)',
    description: DESCRIPTION,
    url: absoluteUrl('/faq'),
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Veelgestelde vragen · 7ENO (Zeno)', description: DESCRIPTION },
}

interface Faq {
  q: string
  /** Plain text: this exact string is both rendered and put in the FAQPage
   *  structured data, so the two can never drift apart. */
  a: string
  /** Optional follow-up link rendered under the answer (not part of the schema). */
  link?: { href: string; label: string }
}

const GROUPS: { title: string; items: Faq[] }[] = [
  {
    title: 'Bestellen en betalen',
    items: [
      {
        q: 'Hoe kan ik betalen?',
        a: 'Je betaalt met iDEAL of met een creditcard of betaalpas. Stripe verwerkt de betaling. Je kaartgegevens worden nooit op onze eigen servers opgeslagen.',
      },
      {
        q: 'Heb ik een account nodig om te bestellen?',
        a: 'Nee. Je kunt als gast bestellen. Met een account kun je de status van je bestelling volgen en je adres bewaren voor een volgende keer.',
      },
      {
        q: 'Kan ik mijn bestelling nog wijzigen of annuleren?',
        a: 'Mail zo snel mogelijk naar info@7eno.shop. Elk stuk wordt op bestelling gemaakt, dus de productie kan snel beginnen. Is die gestart, dan kan de bestelling niet meer worden gewijzigd. Na levering kun je hem wel retourneren.',
      },
    ],
  },
  {
    title: 'Verzending en levering',
    items: [
      {
        q: 'Naar welke landen verzenden jullie?',
        a: 'We verzenden naar Nederland, België, Duitsland, Frankrijk en het Verenigd Koninkrijk.',
      },
      {
        q: 'Wat kost verzending?',
        a: 'Verzending kost €4,95 per bestelling. Vanaf €75 is verzending gratis.',
      },
      {
        q: 'Hoe lang duurt de levering?',
        a: 'Je bestelling wordt gemaakt nadat je hebt besteld. Dat duurt 2 tot 5 werkdagen. Het vervoer duurt daarna nog 2 tot 7 dagen, afhankelijk van het land. De meeste bestellingen komen binnen één tot twee weken aan.',
      },
      {
        q: 'Kan ik mijn bestelling volgen?',
        a: 'Ja. Zodra je pakket is verzonden, staat de trackinginformatie in je account onder Bestellingen. Je krijgt dezelfde gegevens ook per e-mail.',
        link: { href: '/account/login', label: 'Log in om je bestellingen te zien' },
      },
    ],
  },
  {
    title: 'Retourneren en terugbetaling',
    items: [
      {
        q: 'Kan ik mijn bestelling retourneren?',
        a: 'Ja. Je kunt je bestelling binnen 14 dagen na levering retourneren zonder opgaaf van reden, zolang het artikel ongebruikt is en in de oorspronkelijke staat.',
        link: { href: '/returns', label: 'Lees het volledige retourbeleid' },
      },
      {
        q: 'Hoe meld ik een retour aan?',
        a: 'Mail binnen 14 dagen na ontvangst naar info@7eno.shop. Vermeld je bestelnummer en welke artikelen je wilt terugsturen. Je krijgt daarna het retouradres en de instructies per e-mail.',
      },
      {
        q: 'Wanneer krijg ik mijn geld terug?',
        a: 'Nadat we het geretourneerde artikel hebben ontvangen en gecontroleerd, betalen we het volledige aankoopbedrag binnen 14 dagen terug, via dezelfde betaalmethode als waarmee je hebt betaald.',
      },
      {
        q: 'Kan ik een artikel ruilen voor een andere maat?',
        a: 'Elk stuk wordt op bestelling gemaakt, dus er is geen voorraad om mee te ruilen. Het snelst is: het artikel retourneren en een nieuwe bestelling plaatsen in de maat die je nodig hebt.',
        link: { href: '/size-guide', label: 'Bekijk eerst de maattabel' },
      },
      {
        q: 'Wat als mijn artikel beschadigd of verkeerd aankomt?',
        a: 'Mail binnen 30 dagen naar info@7eno.shop met je bestelnummer en een foto. Beschadigde, defecte of verkeerde artikelen vervangen we of betalen we terug, zonder kosten voor jou.',
      },
    ],
  },
  {
    title: 'Producten en maten',
    items: [
      {
        q: 'Waarom duurt het een paar dagen voordat mijn bestelling wordt verzonden?',
        a: 'Er wordt niets vooraf gemaakt. Elk stuk wordt na je bestelling gemaakt en verzonden vanuit de EU. Daardoor duurt het een paar dagen voordat je pakket vertrekt.',
      },
      {
        q: 'Hoe weet ik welke maat ik moet bestellen?',
        a: 'Gebruik de maattabel: meet je borstomvang met een meetlint en vergelijk die met de tabel. Zit je tussen twee maten in, neem dan de grotere voor een ruime pasvorm of de kleinere voor een nauwere pasvorm.',
        link: { href: '/size-guide', label: 'Open de maattabel' },
      },
    ],
  },
]

const ALL = GROUPS.flatMap((g) => g.items)

export default function FaqPage() {
  const breadcrumbs = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Veelgestelde vragen', path: '/faq' },
  ])

  return (
    <main className={styles.page} lang="nl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(ALL.map((f) => ({ question: f.q, answer: f.a })))),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <div className={styles.inner}>
        <header className={styles.hero} data-reveal="hero">
          <h1 className={styles.title}>Veelgestelde vragen</h1>
          <p className={styles.lead}>
            Levertijd, verzendkosten, retourneren en maten. Staat je vraag er niet bij? Mail{' '}
            <a href="mailto:info@7eno.shop" className={styles.link}>info@7eno.shop</a> en een mens
            antwoordt.
          </p>
        </header>

        {GROUPS.map((group) => (
          <section key={group.title} className={styles.section}>
            <h2 className={styles.h2}>{group.title}</h2>
            <div className={styles.faqGroup}>
              <Accordion
                items={group.items.map((item) => ({
                  title: item.q,
                  content: (
                    <>
                      <p>{item.a}</p>
                      {item.link && (
                        <p>
                          <Link href={item.link.href} className={styles.link}>{item.link.label}</Link>
                        </p>
                      )}
                    </>
                  ),
                }))}
              />
            </div>
          </section>
        ))}

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Verder</h2>
          <div className={styles.ctaRow}>
            <Link href="/shop" className={buttonClasses('primary', 'lg')}>Naar de shop</Link>
            <Link href="/about" className={buttonClasses('ghost', 'lg')}>Over 7ENO</Link>
          </div>
        </section>
      </div>
    </main>
  )
}
