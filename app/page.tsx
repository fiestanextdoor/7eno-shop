import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import LoopVideo from '@/components/home/LoopVideo'
import PiecePanel from '@/components/home/PiecePanel'
import { buttonClasses } from '@/components/ui/Button/Button'
import HeroWatch from '@/components/ui/HeroWatch/HeroWatch'
import { MODEL_DUNE, SPORT_ADS } from '@/lib/brand'
import { getShopProducts, type ShopProduct } from '@/lib/catalog'
import { currentTimeMs, getDrop, isDropListed, toDropView } from '@/lib/drops'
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
 * The shop holds two pieces. Each comes in four colours; the first one leads
 * the panel. The leads are the colours the hero does not show, and far enough
 * apart that the two pieces do not look alike.
 */
const PIECES = [
  {
    match: 'Oversized',
    name: 'Oversized hoodie',
    colours: [
      { name: 'Rose Red', src: '/drops/olympn-sport/rose-red.webp', swatch: 'var(--c-swatch-rose-red)' },
      { name: 'Pistachio', src: '/drops/olympn-sport/pistachio.webp', swatch: 'var(--c-swatch-pistachio)' },
      { name: 'Mocha', src: '/drops/olympn-sport/mocha.webp', swatch: 'var(--c-swatch-mocha)' },
      { name: 'Obsidian', src: '/drops/olympn-sport/obsidian-oversized.webp', swatch: 'var(--c-swatch-obsidian)' },
    ],
  },
  {
    match: 'Relaxed',
    name: 'Relaxed hoodie',
    colours: [
      { name: 'Maritime', src: '/drops/olympn-sport/maritime.webp', swatch: 'var(--c-swatch-maritime)' },
      { name: 'Dune', src: '/drops/olympn-sport/dune.webp', swatch: 'var(--c-swatch-dune)' },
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

  const sport = getDrop('olympn-sport')
  const sportView = sport && isDropListed(sport, now, clock) ? toDropView(sport, now, clock) : null
  const tiles = await toTiles(products.filter((p) => p.drop.id === 'olympn-sport'), now, products)
  const [adLeft, adRight] = [SPORT_ADS[1], SPORT_ADS[0]]
  const dropHref = sportView?.href ?? '/shop'
  // Once the pieces are in the shop, a panel links to the piece itself and shows its price.
  const inShop = (match: string): TileProduct | undefined => tiles.find((tile) => tile.name.includes(match))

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
          <Link href={dropHref} className={buttonClasses('primary', 'lg')}>Bekijk de hoodies</Link>
        </div>
      </section>

      <section className={styles.pieces} aria-label="De twee hoodies">
        {PIECES.map((piece) => {
          const tile = inShop(piece.match)
          return <PiecePanel key={piece.name} name={piece.name} href={tile?.href ?? dropHref} price={tile?.price ?? null} colours={piece.colours} />
        })}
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
