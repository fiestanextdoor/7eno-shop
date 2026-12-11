import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { buttonClasses } from '@/components/ui/Button/Button'
import FitCarousel, { type SpinProduct } from '@/components/ui/FitCarousel/FitCarousel'
import HeroWatch from '@/components/ui/HeroWatch/HeroWatch'
import HomeMotion from '@/components/ui/HomeMotion/HomeMotion'
import MythStage from '@/components/ui/MythStage/MythStage'
import WaitlistForm from '@/components/ui/WaitlistForm/WaitlistForm'
import { MODEL_DUNE, WORDMARK_XL } from '@/lib/brand'
import { MEMBERS_NAME } from '@/lib/members'
import { BRAND, absoluteUrl } from '@/lib/seo'
import { FREE_SHIPPING_THRESHOLD } from '@/lib/shipping'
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

/**
 * The two pieces in "Kies je fit", from the Blender renders, each with its bust from the Doré
 * engraving on the back of the tee and its name split in two around it. Not in the shop yet: no
 * `buy`, so no price and "Bekijk product" leads to the waitlist. Releasing one for sale means
 * filling in its `buy` here (provider, product id, variants); nothing else holds the sale back.
 */
const SPIN_PRODUCTS: SpinProduct[] = [
  {
    slug: 'fallen-angels-tee',
    name: 'Fallen Angels Tee',
    split: ['Fallen', 'Angels'],
    credit: <>Naar Gustave Doré, <i>Paradise Lost</i></>,
    angel: { src: '/products/engelen/buste-gevallen.webp', width: 2560, height: 3200 },
  },
  { slug: 'sporttas', name: 'Sporttas', split: ['Sport', 'tas'], angel: { src: '/products/engelen/buste-aarts.webp', width: 2560, height: 3200 } },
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

export default function HomePage() {
  return (
    <main className={styles.page} lang="nl">
      <HeroWatch />
      <HomeMotion />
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
          <Link href="/collections/olympn-sport" className={buttonClasses('primary', 'lg')}>Shop de drop</Link>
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
        {/* The giant product name is the visible title; the section's name is for screen readers. */}
        <h2 id="home-shop-title" className={styles.srOnly}>Kies je fit</h2>
        <FitCarousel products={SPIN_PRODUCTS} waitlistHref="#wachtlijst" />
      </section>

      <section id="drop" className={styles.campaign} aria-labelledby="home-drop-title">
        <div className={styles.campaignField} data-tone="dark">
          <div className={styles.card} data-reveal>
            <p className={styles.label}>New in · Editie 02</p>
            <h2 id="home-drop-title" className={styles.cardTitle}>Divine<br />Authority.</h2>
            <p>OLYMPN Sport. Twee hoodies, oversized en relaxed, elk in vier kleuren.</p>
            <Link href="/collections/olympn-sport" className={buttonClasses('primary', 'lg')}>Shop de drop</Link>
          </div>
        </div>
        <figure className={`${styles.slot} ${styles.campaignSlot}`}>
          <p className={styles.slotLabel}>Campagnebeeld · nog te maken · staand 4:5</p>
          <p>Eén model, begin 20, in de Oversized hoodie in Obsidian, baggy jeans. Kikvorsperspectief: de camera laag, het model kijkt kalm omlaag in de lens, als een god die neerkijkt. Achter hem een witte marmeren zuil en een strakblauwe Griekse lucht. Harde middagzon, scherpe schaduwen, warme korrelige film. Hoodie en gezicht in het bovenste derde, zodat het naast “Divine Authority.” werkt.</p>
          <p className={styles.slotNote}>Waarom: de kop belooft goddelijk gezag; dit beeld laat het zien. Obsidian contrasteert met het crimson ernaast.</p>
        </figure>
      </section>

      <MythStage />

      <section id="wachtlijst" className={styles.members} data-tone="dark" aria-labelledby="home-members-title">
        <div className={styles.membersInner} data-reveal>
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
