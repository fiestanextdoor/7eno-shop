import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import SocialBand from '@/components/ui/SocialBand/SocialBand'
import WaitlistForm from '@/components/ui/WaitlistForm/WaitlistForm'
import { SPORT_ADS } from '@/lib/brand'
import { getShopProducts, type ShopProduct } from '@/lib/catalog'
import { currentTimeMs, getDrop, isDropListed, toDropView } from '@/lib/drops'
import { getInstagramPosts } from '@/lib/instagram'
import { isPreviewSession } from '@/lib/preview-session'
import { toTiles, type TileProduct } from '@/lib/tiles'
import LoopVideo from './LoopVideo'
import styles from './proposal.module.css'

// A proposal for the home page, next to the current one so the two can be
// compared on the preview. Not linked, not indexed. Once approved it replaces
// app/page.tsx and this route goes.
export const metadata: Metadata = {
  title: 'Home proposal',
  robots: { index: false, follow: false },
}

export const revalidate = 60

/** Hero stills: a frame five seconds into each ad, where the model fills the picture. */
const HERO_POSTER: Record<string, string> = {
  '/brand/ad-dune.mp4': '/brand/ad-dune-hero.jpg',
  '/brand/ad-pistachio.mp4': '/brand/ad-pistachio-hero.jpg',
}

/** The piece in the middle panel: the cream hoodie on crimson, the Varsity colours. */
const HERO_PIECE = { src: '/drops/olympn-sport/dune.webp', alt: 'OLYMPN Sport Relaxed Hoodie in Dune' }

/** The Olympian model photos, one per colourway, with the name the shop uses for it. */
const OLYMPIAN_LOOKS = [
  { src: '/olympian/olympian-teal-model.jpg', colour: 'Ocean' },
  { src: '/olympian/olympian-clay-model.jpg', colour: 'Coconut' },
  { src: '/olympian/olympian-wheat-model.jpg', colour: 'Sand' },
  { src: '/olympian/olympian-rosa-model.jpg', colour: 'Flamingo' },
]

interface RailProps {
  title: string
  href: string
  tiles: TileProduct[]
  /** Shown instead of tiles while the edition has no products in the shop yet. */
  lineup: string[]
}

/** One edition as a row that scrolls sideways: flat tiles, edge to edge. */
function Rail({ title, href, tiles, lineup }: RailProps) {
  const headingId = `rail-${title.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <section className={styles.rail} aria-labelledby={headingId}>
      <div className={styles.railHead}>
        <h2 id={headingId} className={styles.railTitle}>{title}</h2>
        <Link href={href} className={styles.textLink}>View all</Link>
      </div>
      <ul className={styles.railTrack}>
        {tiles.length > 0
          ? tiles.map((tile) => (
              <li key={tile.slug} className={styles.tile}>
                <Link href={tile.href} className={styles.tileLink}>
                  <span className={styles.tileMedia}>
                    {tile.image && (
                      <Image src={tile.image} alt={tile.imageAlt} fill sizes="(min-width: 1024px) 24vw, 62vw" className={styles.contain} />
                    )}
                  </span>
                  <span className={styles.tileName}>{tile.name}</span>
                  {tile.price && <span className={styles.tilePrice}>{tile.price}</span>}
                </Link>
              </li>
            ))
          : lineup.map((src, i) => (
              <li key={src} className={styles.tile}>
                <Link href={href} className={styles.tileLink}>
                  <span className={styles.tileMedia}>
                    <Image src={src} alt={`${title}, piece ${i + 1}`} fill sizes="(min-width: 1024px) 24vw, 62vw" className={styles.contain} />
                  </span>
                </Link>
              </li>
            ))}
      </ul>
    </section>
  )
}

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
  const olympian = getDrop('olympian')
  const sportView = sport && isDropListed(sport, now, clock) ? toDropView(sport, now, clock) : null
  const olympianView = olympian && isDropListed(olympian, now, clock) ? toDropView(olympian, now, clock) : null
  const [sportTiles, olympianTiles, posts] = await Promise.all([
    toTiles(products.filter((p) => p.drop.id === 'olympn-sport'), now, products),
    toTiles(products.filter((p) => p.drop.id === 'olympian'), now, products),
    getInstagramPosts(),
  ])
  const [adLeft, adRight] = [SPORT_ADS[1], SPORT_ADS[0]]

  return (
    <main className={styles.page}>
      {sportView && (
        <section className={styles.hero} data-overlay-hero aria-labelledby="proposal-hero-title">
          <div className={styles.panels}>
            <div className={styles.panel}>
              <LoopVideo src={adLeft.src} poster={HERO_POSTER[adLeft.src] ?? adLeft.poster} label={adLeft.label} className={styles.cover} />
            </div>
            <div className={`${styles.panel} ${styles.panelBrand}`}>
              <Image
                src={HERO_PIECE.src}
                alt={HERO_PIECE.alt}
                fill
                sizes="(min-width: 1024px) 34vw, 86vw"
                loading="eager"
                fetchPriority="high"
                className={styles.cutout}
              />
            </div>
            <div className={styles.panel}>
              <LoopVideo src={adRight.src} poster={HERO_POSTER[adRight.src] ?? adRight.poster} label={adRight.label} className={styles.cover} />
            </div>
          </div>
          <div className={styles.heroCopy}>
            <h1 id="proposal-hero-title" className={styles.heroTitle}>{sportView.title}</h1>
            <p className={styles.heroLine}>Eight heavyweight hoodies. Made to order, in numbered editions.</p>
            <Link href={sportView.href} className={styles.cta}>Shop the drop</Link>
          </div>
        </section>
      )}

      {sportView && <Rail title={sportView.title} href={sportView.href} tiles={sportTiles} lineup={sportView.hero.lineup} />}

      <section className={styles.statement} data-ground="dark" aria-labelledby="proposal-statement-title">
        <h2 id="proposal-statement-title" className={styles.statementTitle}>Nothing is made before you order it.</h2>
        <div className={styles.statementForm}>
          <p>One email when a new edition opens. No newsletter.</p>
          <WaitlistForm compact />
        </div>
      </section>

      {olympianView && (
        <section className={styles.looks} aria-labelledby="proposal-looks-title">
          <div className={styles.looksHead}>
            <h2 id="proposal-looks-title" className={styles.looksTitle}>{olympianView.title}</h2>
            <div className={styles.looksText}>
              <p>{olympianView.intro}</p>
              <Link href={olympianView.href} className={styles.textLink}>Shop Olympian</Link>
            </div>
          </div>
          <ul className={styles.looksGrid}>
            {OLYMPIAN_LOOKS.map((look) => (
              <li key={look.src} className={styles.look}>
                <Link href={olympianView.href} className={styles.lookLink}>
                  <Image
                    src={look.src}
                    alt={`Model wearing the Olympian tee in ${look.colour}`}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className={styles.cover}
                  />
                  <span className={styles.lookName}>{look.colour}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {olympianView && <Rail title="Olympian pieces" href={olympianView.href} tiles={olympianTiles} lineup={[]} />}

      <SocialBand posts={posts} />
    </main>
  )
}
