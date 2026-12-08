import type { Metadata } from 'next'
import Link from 'next/link'
import { getShopProducts, type ShopProduct } from '@/lib/catalog'
import {
  getProduct as getPrintfulProduct, getCatalogProductId, getSizeGuide, type SizeGuide,
} from '@/lib/printful'
import { HIDDEN_SIZES } from '@/lib/product-classify'
import { productSlug } from '@/lib/slug'
import { absoluteUrl, breadcrumbJsonLd } from '@/lib/seo'
import { buttonClasses } from '@/components/ui/Button/Button'
import styles from '@/components/ui/TextPage/TextPage.module.css'

const DESCRIPTION =
  'Maattabel voor 7ENO (Zeno) streetwear: lichaamsmaten in centimeters, hoe je jezelf opmeet en hoe elke pasvorm valt.'

export const metadata: Metadata = {
  title: 'Maattabel: vind je maat',
  description: DESCRIPTION,
  keywords: [
    'size guide', 'maattabel', 'maattabel t-shirt', 'welke maat t-shirt', 'unisex tee size',
    '7ENO maten', 'Zeno maten', 'streetwear sizing', 'oversized tee maat',
  ],
  alternates: { canonical: '/size-guide' },
  openGraph: {
    title: 'Maattabel · 7ENO (Zeno)',
    description: DESCRIPTION,
    url: absoluteUrl('/size-guide'),
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Maattabel · 7ENO (Zeno)', description: DESCRIPTION },
}

// Size tables come from Printful's catalogue; they change rarely, so a daily
// window is plenty and keeps this page cheap to serve.
export const revalidate = 86400

const MEASURE_STEPS = [
  {
    title: 'Borst',
    body: 'Meet rond het breedste deel van je borst. Houd het meetlint plat en recht onder je armen. Adem normaal en trek het lint niet strak.',
  },
  {
    title: 'Lengte',
    body: 'Meet vanaf het hoogste punt van je schouder recht naar beneden, tot waar je wilt dat het kledingstuk eindigt.',
  },
  {
    title: 'Vergelijk en kies',
    body: 'Vergelijk je borstomvang met de tabel hieronder. Zit je tussen twee maten in, neem dan de grotere voor een ruime pasvorm of de kleinere voor een nauwere pasvorm.',
  },
]

/** A product whose size table represents a whole group in the shop. */
interface GuideTarget {
  label: string
  /** Matched case-insensitively against the product name. */
  match: (name: string) => boolean
}

const TARGETS: GuideTarget[] = [
  {
    label: 'Olympian ringer tee',
    match: (n) => n.startsWith('olympian ') && n.includes('tee') && !n.includes('knitted'),
  },
  {
    label: 'Olympian knitted tee',
    match: (n) => n.startsWith('olympian ') && n.includes('knitted'),
  },
  {
    label: 'OLYMPN Sport oversized hoodie',
    match: (n) => n.startsWith('olympn sport ') && n.includes('oversized'),
  },
  {
    label: 'OLYMPN Sport relaxed hoodie',
    match: (n) => n.startsWith('olympn sport ') && n.includes('relaxed'),
  },
]

interface ResolvedGuide {
  label: string
  slug: string
  productName: string
  guide: SizeGuide
}

/** Pull the real Printful size table for one representative product. */
async function guideFor(
  target: GuideTarget,
  products: ShopProduct[],
): Promise<ResolvedGuide | null> {
  const product = products.find((p) => p.provider === 'printful' && target.match(p.name.toLowerCase()))
  if (!product) return null
  try {
    const detail = await getPrintfulProduct(product.id)
    const variants = detail.sync_variants
    const firstVariantId = variants[0]?.variant_id
    if (!firstVariantId) return null
    const catalogProductId = await getCatalogProductId(firstVariantId)
    if (!catalogProductId) return null
    const offeredSizes = [...new Set(variants.map((v) => v.size).filter(Boolean))].filter(
      (s) => !HIDDEN_SIZES.has(s),
    )
    const guide = await getSizeGuide(catalogProductId, offeredSizes)
    if (!guide || guide.sizes.length === 0 || guide.rows.length === 0) return null
    return { label: target.label, slug: productSlug(product.name), productName: product.name, guide }
  } catch {
    // A provider hiccup shouldn't take the page down; the measuring guide and
    // fit notes below are useful on their own.
    return null
  }
}

export default async function SizeGuidePage() {
  let products: ShopProduct[] = []
  try {
    products = await getShopProducts()
  } catch {
    // fall through: page renders without the tables
  }

  const resolved = (await Promise.all(TARGETS.map((t) => guideFor(t, products)))).filter(
    (g): g is ResolvedGuide => g !== null,
  )

  // Two products can share one catalogue blank (and so one identical table);
  // showing it twice would just pad the page.
  const seen = new Set<string>()
  const guides = resolved.filter((g) => {
    const key = JSON.stringify(g.guide)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  const breadcrumbs = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Maattabel', path: '/size-guide' },
  ])

  return (
    <main className={styles.page} lang="nl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />

      <div className={styles.inner}>
        <header className={styles.hero} data-reveal="hero">
          <h1 className={styles.title}>Maattabel</h1>
          <p className={styles.lead}>
            Dit zijn lichaamsmaten in centimeters: de maat die bij je lichaam past, niet de breedte
            van het kledingstuk als het plat ligt.
          </p>
        </header>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Zo meet je jezelf op</h2>
          <p className={styles.body}>
            Je hebt een meetlint nodig en het liefst iemand die helpt. Meet over het ondergoed of
            de dunne laag die je er normaal onder draagt.
          </p>
          <ol className={styles.steps}>
            {MEASURE_STEPS.map((s, i) => (
              <li key={s.title} className={styles.step}>
                <span className={styles.stepNum} aria-hidden="true">{i + 1}</span>
                <div className={styles.stepBody}>
                  <span className={styles.stepTitle}>{s.title}</span>
                  {s.body}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {guides.length > 0 ? (
          guides.map((g) => (
            <section key={g.label} className={styles.section}>
              <h2 className={styles.h2}>{g.label}</h2>
              <p className={styles.body}>
                Maten zoals de fabrikant ze opgeeft, in {g.guide.unit}. Voorbeeldproduct:{' '}
                <Link href={`/shop/${g.slug}`} className={styles.link}>{g.productName}</Link>.
              </p>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <caption>{g.label}: lichaamsmaten ({g.guide.unit})</caption>
                  <thead>
                    <tr>
                      <th scope="col">Maat</th>
                      {g.guide.sizes.map((s) => (
                        <th key={s} scope="col">{s}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {g.guide.rows.map((row) => (
                      <tr key={row.label}>
                        <th scope="row">{row.label}</th>
                        {g.guide.sizes.map((s) => (
                          <td key={s}>{row.values[s] || '-'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))
        ) : (
          <section className={styles.section} data-reveal="up">
            <h2 className={styles.h2}>Maattabellen</h2>
            <p className={styles.body}>
              De maattabellen staan op elke productpagina, onder &ldquo;Maattabel&rdquo;, omdat ze
              per kledingstuk verschillen. Open een product in de{' '}
              <Link href="/shop" className={styles.link}>shop</Link> om de tabel van dat stuk te
              zien.
            </p>
          </section>
        )}

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Hoe de pasvormen vallen</h2>
          <p className={styles.body}>
            De Olympian ringer tee is een zwaar, garment-dyed shirt met een boxy model: het valt
            eerder breed dan lang. Neem je normale maat voor een ruime pasvorm. Neem alleen een
            maat groter als je het duidelijk oversized wilt.
          </p>
          <p className={styles.body}>
            De knitted tee is de zwaarste van de twee en rekt minder mee. Zit je daar tussen twee
            maten in, neem dan de grotere.
          </p>
          <p className={styles.body}>
            De OLYMPN Sport-hoodies zijn er in twee pasvormen, Oversized en Relaxed, elk met een
            eigen tabel op de productpagina. Vergelijk je borstomvang met de tabel van de pasvorm die je wilt.
          </p>
          <p className={styles.body}>
            Unisex maten volgen de herenmaten. Draag je meestal een damesmaat en wil je een
            aansluitende pasvorm, dan is één maat kleiner meestal de veiligste keuze.
          </p>
        </section>

        <section className={styles.section} data-reveal="up">
          <h2 className={styles.h2}>Twijfel je nog?</h2>
          <p className={styles.body}>
            Bestel de maat die je denkt nodig te hebben. Past die niet, dan kun je{' '}
            <Link href="/returns" className={styles.link}>binnen 14 dagen retourneren</Link>.
            Of mail{' '}
            <a href="mailto:info@7eno.shop" className={styles.link}>info@7eno.shop</a> met je
            borstomvang en het stuk dat je wilt bestellen.
          </p>
          <div className={styles.ctaRow}>
            <Link href="/shop" className={buttonClasses('primary', 'lg')}>Naar de shop</Link>
            <Link href="/faq" className={buttonClasses('ghost', 'lg')}>Veelgestelde vragen</Link>
          </div>
        </section>
      </div>
    </main>
  )
}
