import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { buttonClasses } from '@/components/ui/Button/Button'
import { BEELDMERK, SPORT_ADS } from '@/lib/brand'
import { getShopProducts, type ShopProduct } from '@/lib/catalog'
import { currentTimeMs, getDrop, isDropListed, toDropView } from '@/lib/drops'
import { isPreviewSession } from '@/lib/preview-session'
import { BRAND } from '@/lib/seo'
import { toTiles, type TileProduct } from '@/lib/tiles'
import HeroPause from './HeroPause'
import HeroWatch from './HeroWatch'
import LoopVideo from './LoopVideo'
import styles from './proposal.module.css'

// A proposal for the home page, next to the current one so the two can be
// compared on the preview. Not linked, not indexed. Once approved it replaces
// app/page.tsx and this route goes.
export const metadata: Metadata = {
  title: 'Voorstel home',
  robots: { index: false, follow: false },
}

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
      { name: 'Rose Red', src: '/drops/olympn-sport/rose-red.webp' },
      { name: 'Pistachio', src: '/drops/olympn-sport/pistachio.webp' },
      { name: 'Mocha', src: '/drops/olympn-sport/mocha.webp' },
      { name: 'Obsidian', src: '/drops/olympn-sport/obsidian-oversized.webp' },
    ],
  },
  {
    match: 'Relaxed',
    name: 'Relaxed hoodie',
    colours: [
      { name: 'Maritime', src: '/drops/olympn-sport/maritime.webp' },
      { name: 'Dune', src: '/drops/olympn-sport/dune.webp' },
      { name: 'Olive', src: '/drops/olympn-sport/olive.webp' },
      { name: 'Obsidian', src: '/drops/olympn-sport/obsidian-relaxed.webp' },
    ],
  },
]

export default async function HomeProposal() {
  const now = currentTimeMs()
  const clock = { preview: await isPreviewSession() }

  let products: ShopProduct[] = []
  try {
    products = await getShopProducts(now, clock)
  } catch (err) {
    console.error('[Proposal] getShopProducts failed:', err)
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
      <section className={styles.hero} data-overlay-hero aria-labelledby="proposal-hero-title">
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
          <h1 id="proposal-hero-title" className={styles.heroTitle}>OLYMPN Sport</h1>
          <div className={styles.heroActions}>
            <Link href={dropHref} className={buttonClasses('primary', 'lg')}>Bekijk de hoodies</Link>
            <HeroPause className={styles.pause} />
          </div>
        </div>
      </section>

      <section className={styles.pieces} aria-label="De twee hoodies">
        {PIECES.map((piece) => {
          const tile = inShop(piece.match)
          const href = tile?.href ?? dropHref
          const [lead, ...rest] = piece.colours
          return (
            <article key={piece.name} className={styles.piece}>
              <Link href={href} className={styles.pieceLead}>
                <Image src={lead.src} alt={`${piece.name} in ${lead.name}`} fill sizes="(min-width: 768px) 50vw, 100vw" className={styles.contain} />
              </Link>
              <div className={styles.pieceInfo}>
                <h2 className={styles.pieceName}>
                  <Link href={href} className={styles.pieceNameLink}>{piece.name}</Link>
                </h2>
                <p className={styles.pieceMeta}>{tile?.price ?? `${piece.colours.length} kleuren`}</p>
              </div>
              <ul className={styles.pieceColours}>
                {rest.map((colour) => (
                  <li key={colour.name} className={styles.pieceColour}>
                    <Link href={href} className={styles.pieceColourLink} aria-label={`${piece.name} in ${colour.name}`}>
                      <Image src={colour.src} alt="" fill sizes="(min-width: 768px) 17vw, 34vw" className={styles.contain} />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </section>

      {/* The brand itself: the lightning 7 large on navy, and the two facts worth knowing. */}
      <section className={styles.about} data-ground="dark" aria-labelledby="proposal-about-title">
        <div className={styles.aboutMark}>
          <Image src={BEELDMERK.maritime.src} alt="" width={BEELDMERK.maritime.width} height={BEELDMERK.maritime.height} sizes="(min-width: 768px) 28vw, 52vw" className={styles.aboutImage} />
        </div>
        <div className={styles.aboutText}>
          <h2 id="proposal-about-title" className={styles.aboutTitle}>Over 7ENO</h2>
          <p className={styles.aboutLine}>
            7ENO spreek je uit als Zeno. Het is het kledinglabel van {BRAND.parent} uit {BRAND.address.city}.
          </p>
          <Link href="/about" className={buttonClasses('primary', 'lg')}>Over ons</Link>
        </div>
      </section>
    </main>
  )
}
