import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { buttonClasses } from '@/components/ui/Button/Button'
import HeroWatch from '@/components/ui/HeroWatch/HeroWatch'
import WaitlistForm from '@/components/ui/WaitlistForm/WaitlistForm'
import { MODEL_DUNE, WORDMARK_XL } from '@/lib/brand'
import { getShopProducts, type ShopProduct } from '@/lib/catalog'
import { currentTimeMs } from '@/lib/drops'
import { MEMBERS_NAME } from '@/lib/members'
import { isPreviewSession } from '@/lib/preview-session'
import { BRAND, absoluteUrl } from '@/lib/seo'
import { FREE_SHIPPING_THRESHOLD } from '@/lib/shipping'
import { toTiles } from '@/lib/tiles'
import styles from './page.module.css'

const HOME_DESCRIPTION = `7ENO (spreek uit: Zeno) is het kledinglabel van ${BRAND.parent} uit ${BRAND.address.city}. Gratis verzending vanaf €${FREE_SHIPPING_THRESHOLD} en 14 dagen retourneren.`

export const metadata: Metadata = {
  // `absolute` overrides the layout template: the homepage carries the full
  // brand phrase itself rather than the template suffix twice.
  title: { absolute: `7ENO (Zeno) · Streetwear van ${BRAND.parent}` },
  description: HOME_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: '7ENO (Zeno) · Streetwear',
    description: HOME_DESCRIPTION,
    url: absoluteUrl('/'),
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '7ENO (Zeno) · Streetwear',
    description: HOME_DESCRIPTION,
  },
}

// Prices and availability come from the shop: refresh at least every minute.
export const revalidate = 60

/**
 * The shop holds two pieces, each in four colours, in this order. A colour is
 * its own product in the shop ("OLYMPN Sport Oversized Hoodie Rose Red"); the
 * pictures here are shown until, and after, it is there.
 */
const FITS = [
  {
    id: 'oversized',
    match: 'Oversized',
    name: 'Oversized hoodie',
    short: 'Oversized',
    lead: 'Oversized fit. Valt ruim, met een lage schouder.',
    brief: 'Eén model, begin 20, in de Oversized hoodie in Pistachio. Van heup tot hoofd, recht van voren, handen in de buidelzak, capuchon af. Vlakke lichtgrijze studio-achtergrond, hard licht van links. Staand 4:5.',
    colours: [
      { name: 'Pistachio', src: '/drops/olympn-sport/pistachio.webp', swatch: 'var(--c-swatch-pistachio)' },
      { name: 'Rose Red', src: '/drops/olympn-sport/rose-red.webp', swatch: 'var(--c-swatch-rose-red)' },
      { name: 'Mocha', src: '/drops/olympn-sport/mocha.webp', swatch: 'var(--c-swatch-mocha)' },
      { name: 'Obsidian', src: '/drops/olympn-sport/obsidian-oversized.webp', swatch: 'var(--c-swatch-obsidian)' },
    ],
  },
  {
    id: 'relaxed',
    match: 'Relaxed',
    name: 'Relaxed hoodie',
    short: 'Relaxed',
    lead: 'Relaxed fit. Valt iets ruimer dan normaal.',
    brief: 'Hetzelfde model in de Relaxed hoodie in Dune. Van heup tot hoofd, driekwart gedraaid, één hand aan de capuchon. Zelfde studio-achtergrond en hetzelfde licht als de Oversized. Staand 4:5.',
    colours: [
      { name: 'Dune', src: '/drops/olympn-sport/dune.webp', swatch: 'var(--c-swatch-dune)' },
      { name: 'Maritime', src: '/drops/olympn-sport/maritime.webp', swatch: 'var(--c-swatch-maritime)' },
      { name: 'Olive', src: '/drops/olympn-sport/olive.webp', swatch: 'var(--c-swatch-olive)' },
      { name: 'Obsidian', src: '/drops/olympn-sport/obsidian-relaxed.webp', swatch: 'var(--c-swatch-obsidian)' },
    ],
  },
]

// One line each, a fact with its number, the way other shops put it.
const USPS = [
  {
    title: `Gratis verzending vanaf €${FREE_SHIPPING_THRESHOLD}`,
    icon: <><path d="M1 6h13v10H1zM14 10h5l4 4v2h-9" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
  },
  {
    title: '14 dagen retourneren',
    icon: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  },
  {
    title: 'Betaal met iDEAL',
    icon: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>,
  },
  {
    title: 'Track & trace bij elke bestelling',
    icon: <><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.800 7 12 7 12z" /><circle cx="12" cy="10" r="2.500" /></>,
  },
]

/** The three pictures are still to be made: until then each card shows what the picture has to be. */
const MYTHS = [
  {
    title: 'De bliksem',
    text: 'Zeus, oppergod van de Olympus, regeerde met de bliksemschicht. In ons beeldmerk slaat die bliksem dwars door de 7.',
    slot: 'Beeld 01 · bliksem · nog te maken',
    brief: 'Onweer boven een kale Griekse bergrug bij schemering. Eén felle bliksemschicht slaat verticaal in, diepblauwe lucht, harde contrasten, korrelige 35mm-film. Staand 4:5, de schicht net rechts van het midden.',
  },
  {
    title: 'De olijfkrans',
    text: 'In het oude Olympia wonnen atleten geen goud, maar een krans van olijftakken. Die krans loopt door ons patroon.',
    slot: 'Beeld 02 · olijf · nog te maken',
    brief: 'Close-up van een olijftak met zilvergroene bladeren tegen een witgekalkte muur in Griekenland. Hard middaglicht, scherpe schaduw van de blaadjes op de muur, warme tint. Staand 4:5, veel lege ruimte.',
  },
  {
    title: 'De Olympus',
    text: `De berg waar de goden woonden. Bij ons is dat ${MEMBERS_NAME}: de leden die een nieuwe editie als eerste zien.`,
    slot: 'Beeld 03 · Olympus · nog te maken',
    brief: 'De top van de berg Olympus bij zonsopkomst, wolken onder de piek, eerste licht oranje op de rotsen. Wijd, stil, monumentaal. Korrelige film, licht onderbelicht. Staand 4:5.',
  },
]

export default async function HomePage() {
  const now = currentTimeMs()
  const clock = { preview: await isPreviewSession() }

  let products: ShopProduct[] = []
  try {
    products = await getShopProducts(now, clock)
  } catch (err) {
    console.error('[Home] getShopProducts failed:', err)
  }

  const tiles = await toTiles(products.filter((p) => p.drop.id === 'olympn-sport'), now, products)
  // A colour is its own product page. The card leads to the first colour that is in the shop, and to the drop until one is.
  const cards = FITS.map((fit) => {
    const tile = fit.colours
      .map((colour) => tiles.find((t) => t.name.includes(fit.match) && t.name.toLowerCase().includes(colour.name.toLowerCase())))
      .find(Boolean)
    return { ...fit, href: tile?.href ?? '/collections/olympn-sport', price: tile?.price ?? null }
  })

  return (
    <main className={styles.page} lang="nl">
      <HeroWatch />
      {/* The first screen: the hero with the four promises under it. */}
      <div className={styles.first}>
      <section className={styles.hero} data-overlay-hero aria-label="Editie 02, OLYMPN Sport">
        {/* The logo as the page's heading: the same wordmark file as the one in the header, large behind the model. */}
        <h1 className={styles.wordmark}>
          <Image
            src={WORDMARK_XL.src}
            alt="7ENO"
            width={WORDMARK_XL.width}
            height={WORDMARK_XL.height}
            sizes="84vw"
            loading="eager"
            fetchPriority="high"
            className={styles.letter}
          />
        </h1>
        <Image
          src={MODEL_DUNE.src}
          alt="Model in de OLYMPN Sport Relaxed hoodie in Dune"
          width={MODEL_DUNE.width}
          height={MODEL_DUNE.height}
          sizes="(min-width: 761px) 540px, 92vw"
          loading="eager"
          fetchPriority="high"
          className={styles.model}
        />
        <div className={styles.heroButtons}>
          <a href="#shop" className={buttonClasses('primary', 'lg')}>Shop de drop</a>
          <a href="#drop" className={`${buttonClasses('ghost', 'lg')} ${styles.onPage}`}>Het verhaal</a>
        </div>
      </section>

      <section className={styles.usps} aria-label="Onze beloftes">
        <ul className={styles.uspList}>
          {USPS.map((usp) => (
            <li key={usp.title} className={styles.usp}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={styles.uspIcon}>{usp.icon}</svg>
              <p className={styles.label}>{usp.title}</p>
            </li>
          ))}
        </ul>
      </section>
      </div>

      <section id="shop" className={styles.shop} data-tone="dark" aria-labelledby="home-shop-title">
        <div className={`${styles.shopHead} ${styles.reveal}`}>
          <p className={styles.label}>Editie 02 · OLYMPN Sport</p>
          <h2 id="home-shop-title" className={styles.shopTitle}>Kies je fit</h2>
        </div>
        <ul className={styles.products}>
          {cards.map((card) => (
            <li key={card.id} className={styles.product}>
              <Link href={card.href} className={styles.productLink}>
                <div className={styles.productPhoto}>
                  {/* The model picture is still to be made: until then the card says what it has to be. */}
                  <div className={`${styles.slot} ${styles.productSlot}`}>
                    <p className={styles.slotLabel}>Modelfoto · nog te maken · staand 4:5</p>
                    <p className={styles.slotNote}>{card.brief}</p>
                  </div>
                  {/* On hover the hoodie itself, the way a shop swaps the model for the product. */}
                  <Image src={card.colours[0].src} alt="" width={1000} height={1000} sizes="(min-width: 761px) 40vw, 92vw" className={styles.productPack} />
                </div>
                <div className={styles.productLine}>
                  <h3 className={styles.productName}>{card.name}</h3>
                  <p className={styles.productPrice}>{card.price ?? 'Binnenkort beschikbaar'}</p>
                </div>
                <div className={styles.productColours}>
                  {card.colours.map((colour) => (
                    <span key={colour.name} className={styles.productChip} style={{ background: colour.swatch }} />
                  ))}
                  <span className={styles.label}>{card.colours.map((colour) => colour.name).join(' / ')}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="drop" className={styles.campaign} aria-labelledby="home-drop-title">
        <div className={styles.campaignField} data-tone="dark">
          <div className={`${styles.card} ${styles.reveal}`}>
            <p className={styles.label}>New in · Editie 02</p>
            <h2 id="home-drop-title" className={styles.cardTitle}>Divine<br />Authority.</h2>
            <p>OLYMPN Sport. Twee hoodies, oversized en relaxed, elk in vier kleuren.</p>
            <a href="#shop" className={buttonClasses('primary', 'lg')}>Kies je fit</a>
          </div>
        </div>
        <figure className={`${styles.slot} ${styles.campaignSlot}`}>
          <p className={styles.slotLabel}>Campagnebeeld · nog te maken · staand 4:5</p>
          <p>Eén model, begin 20, in de Oversized hoodie in Obsidian, baggy jeans. Kikvorsperspectief: de camera laag, het model kijkt kalm omlaag in de lens, als een god die neerkijkt. Achter hem een witte marmeren zuil en een strakblauwe Griekse lucht. Harde middagzon, scherpe schaduwen, warme korrelige film. Hoodie en gezicht in het bovenste derde, zodat het naast “Divine Authority.” werkt.</p>
          <p className={styles.slotNote}>Waarom: de kop belooft goddelijk gezag; dit beeld laat het zien. Obsidian contrasteert met het crimson ernaast.</p>
        </figure>
      </section>

      <section id="mythe" className={styles.myth} aria-labelledby="home-myth-title">
        <div className={`${styles.mythHead} ${styles.reveal}`}>
          <div className={styles.mythHeadText}>
            <p className={`${styles.label} ${styles.brandInk}`}>Zeus-inspired streetwear</p>
            <h2 id="home-myth-title" className={styles.mythTitle}>De mythe achter 7ENO</h2>
          </div>
          <p className={styles.mythIntro}>De 7 is een Z: je zegt Zeno. Alles aan het merk komt van de Olympus, van het beeldmerk tot het patroon.</p>
        </div>
        <div className={styles.cards}>
          {MYTHS.map((myth) => (
            <article key={myth.title} className={`${styles.mythCard} ${styles.reveal}`}>
              <div className={`${styles.slot} ${styles.mythSlot}`}>
                <p className={styles.slotLabel}>{myth.slot}</p>
                <p>{myth.brief}</p>
              </div>
              <h3 className={styles.mythCardTitle}>{myth.title}</h3>
              <p className={styles.mythText}>{myth.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.members} data-tone="dark" aria-labelledby="home-members-title">
        <div className={`${styles.membersInner} ${styles.reveal}`}>
          <div>
            <p className={`${styles.label} ${styles.accentInk}`}>Nieuwsbrief</p>
            <h2 id="home-members-title" className={styles.membersTitle}>Betreed de Olympus</h2>
            <p className={styles.membersLine}>Word {MEMBERS_NAME}. Schrijf je in en hoor als eerste wanneer een nieuwe drop live gaat.</p>
          </div>
          <WaitlistForm label="E-mailadres" submitLabel="Inschrijven" solid doneMessage="Je staat op de lijst. Je hoort als eerste wanneer een nieuwe drop live gaat." />
        </div>
      </section>
    </main>
  )
}
