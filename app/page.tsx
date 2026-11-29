import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import AccountCta from '@/components/AccountCta/AccountCta'
import LoopVideo from '@/components/home/LoopVideo'
import PiecePanel from '@/components/home/PiecePanel'
import { buttonClasses } from '@/components/ui/Button/Button'
import HeroWatch from '@/components/ui/HeroWatch/HeroWatch'
import WaitlistForm from '@/components/ui/WaitlistForm/WaitlistForm'
import { MODEL_DUNE, SPORT_ADS } from '@/lib/brand'
import { getShopProducts, type ShopProduct } from '@/lib/catalog'
import { currentTimeMs } from '@/lib/drops'
import { MEMBERS_NAME } from '@/lib/members'
import { isPreviewSession } from '@/lib/preview-session'
import { BRAND, absoluteUrl } from '@/lib/seo'
import { FREE_SHIPPING_THRESHOLD } from '@/lib/shipping'
import { toTiles, type TileProduct } from '@/lib/tiles'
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

/** Hero stills: a frame five seconds into each ad, where the model fills the picture. */
const HERO_POSTER: Record<string, string> = {
  '/brand/ad-dune.mp4': '/brand/ad-dune-hero.jpg',
  '/brand/ad-pistachio.mp4': '/brand/ad-pistachio-hero.jpg',
}

/** The piece in the middle panel: the obsidian hoodie on crimson. Not a colour the videos beside it already show. */
const HERO_PIECE = { src: '/drops/olympn-sport/obsidian-oversized.webp', alt: 'OLYMPN Sport Oversized Hoodie in Obsidian' }

/**
 * The shop holds two pieces, and the home page is where they are shown and
 * chosen: "Shop" in the menu jumps to this part of the page. Each piece comes
 * in four colours; the first one leads its band and has a photo of it worn.
 */
const PIECES = [
  {
    match: 'Oversized',
    name: 'Oversized hoodie',
    colours: [
      { name: 'Pistachio', src: '/drops/olympn-sport/pistachio.webp', swatch: 'var(--c-swatch-pistachio)', worn: '/brand/ad-pistachio-hero.jpg' },
      { name: 'Rose Red', src: '/drops/olympn-sport/rose-red.webp', swatch: 'var(--c-swatch-rose-red)' },
      { name: 'Mocha', src: '/drops/olympn-sport/mocha.webp', swatch: 'var(--c-swatch-mocha)' },
      { name: 'Obsidian', src: '/drops/olympn-sport/obsidian-oversized.webp', swatch: 'var(--c-swatch-obsidian)' },
    ],
  },
  {
    match: 'Relaxed',
    name: 'Relaxed hoodie',
    colours: [
      { name: 'Dune', src: '/drops/olympn-sport/dune.webp', swatch: 'var(--c-swatch-dune)', worn: '/brand/ad-dune-worn.jpg' },
      { name: 'Maritime', src: '/drops/olympn-sport/maritime.webp', swatch: 'var(--c-swatch-maritime)' },
      { name: 'Olive', src: '/drops/olympn-sport/olive.webp', swatch: 'var(--c-swatch-olive)' },
      { name: 'Obsidian', src: '/drops/olympn-sport/obsidian-relaxed.webp', swatch: 'var(--c-swatch-obsidian)' },
    ],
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
  const [adLeft, adRight] = [SPORT_ADS[1], SPORT_ADS[0]]
  // Each colour is its own product in the shop: "OLYMPN Sport Oversized Hoodie Rose Red".
  const inShop = (piece: string, colour: string): TileProduct | undefined =>
    tiles.find((tile) => tile.name.includes(piece) && tile.name.toLowerCase().includes(colour.toLowerCase()))
  const pieces = PIECES.map((piece) => ({
    name: piece.name,
    colours: piece.colours.map((colour) => {
      const tile = inShop(piece.match, colour.name)
      return { ...colour, href: tile?.href, price: tile?.price }
    }),
  }))
  const forSale = pieces.some((piece) => piece.colours.some((colour) => colour.href))

  return (
    <main className={styles.page} lang="nl">
      <HeroWatch />
      <section className={styles.hero} data-overlay-hero aria-labelledby="home-hero-title">
        <div className={styles.panels}>
          <div className={styles.panel}>
            <LoopVideo src={adLeft.src} poster={HERO_POSTER[adLeft.src] ?? adLeft.poster} label="Model in de Oversized hoodie, Pistachio" className={styles.cover} />
          </div>
          <div className={`${styles.panel} ${styles.panelBrand}`}>
            <Image src={HERO_PIECE.src} alt={HERO_PIECE.alt} fill sizes="(min-width: 1024px) 34vw, 86vw" loading="eager" fetchPriority="high" className={styles.cutout} />
          </div>
          <div className={styles.panel}>
            <LoopVideo src={adRight.src} poster={HERO_POSTER[adRight.src] ?? adRight.poster} label="Model in de Relaxed hoodie, Dune" className={styles.cover} />
          </div>
        </div>
        <div className={styles.heroCopy} data-ground="dark">
          <h1 id="home-hero-title" className={styles.heroTitle}>OLYMPN Sport</h1>
          <a href="#shop" className={buttonClasses('primary', 'lg')}>Bekijk de hoodies</a>
        </div>
      </section>

      {/* The shop: the two pieces, one band each. */}
      <section id="shop" className={styles.shop} aria-labelledby="home-shop-title">
        <h2 id="home-shop-title" className={styles.shopTitle}>Shop</h2>
        {pieces.map((piece, i) => (
          <PiecePanel key={piece.name} name={piece.name} colours={piece.colours} flip={i % 2 === 1} />
        ))}
        {!forSale && (
          <div className={styles.soon}>
            <p className={styles.soonTitle}>Binnenkort te koop</p>
            <WaitlistForm dropId="olympn-sport" />
          </div>
        )}
      </section>

      {/* The account, under its own name. */}
      <section className={styles.members} data-ground="dark" aria-labelledby="home-members-title">
        <h2 id="home-members-title" className={styles.membersTitle}>{MEMBERS_NAME}</h2>
        <div className={styles.membersText}>
          <p className={styles.membersLine}>{MEMBERS_NAME} spreek je uit als zone. Het is je account bij 7ENO, daarmee volg je je bestellingen.</p>
          <AccountCta>Account aanmaken</AccountCta>
        </div>
      </section>

      {/* The brand itself: a campaign picture on one half, the two facts worth knowing on the other. */}
      <section className={styles.about} data-ground="dark" aria-labelledby="home-about-title">
        <div className={styles.aboutMedia}>
          <Image src={MODEL_DUNE.src} alt="Model in de Relaxed hoodie in Dune" fill sizes="(min-width: 768px) 50vw, 100vw" className={styles.aboutImage} />
        </div>
        <div className={styles.aboutText}>
          <h2 id="home-about-title" className={styles.aboutTitle}>Over 7ENO</h2>
          <p className={styles.aboutLine}>
            7ENO spreek je uit als Zeno. Het is het kledinglabel van {BRAND.parent} uit {BRAND.address.city}.
          </p>
          <Link href="/about" className={buttonClasses('primary', 'lg')}>Over ons</Link>
        </div>
      </section>
    </main>
  )
}
