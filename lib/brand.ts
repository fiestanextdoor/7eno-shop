/**
 * The 2027 house style outside CSS: palette values and the files in
 * public/brand, with their pixel sizes. Mail, the manifest, the favicon, the
 * OG images and the logo component read from here, so a new export from Joep
 * changes one place. Generated sizes come from scripts/build-brand-assets.mjs.
 * Varsity (crimson, cream, obsidian) is the brand; Maritime (navy, sky, off
 * white) is the calm base of the site.
 */
import generated from './brand-assets.json'

export const BRAND_COLOURS = {
  crimson: '#6E1A1F',
  cream: '#F1E6D2',
  obsidian: '#141414',
  maritime: '#1F3550',
  sky: '#9DB7D5',
  offWhite: '#F2F0EA',
} as const

/** Varsity on light and crimson grounds, Maritime on navy ones. */
export type BrandTone = 'varsity' | 'maritime'

export interface BrandImage {
  src: string
  width: number
  height: number
}

export interface BrandIcon extends BrandImage {
  purpose: 'any' | 'maskable'
}

export interface BrandVideo extends BrandImage {
  poster: string
  label: string
}

function generatedImage(name: keyof typeof generated): BrandImage {
  return { src: `/brand/${name}`, width: generated[name].width, height: generated[name].height }
}

/** The 7ENO wordmark with its outline and shadow, on a transparent ground. */
export const WORDMARK: Record<BrandTone, BrandImage> = {
  varsity: generatedImage('7eno-wordmark-varsity.png'),
  maritime: generatedImage('7eno-wordmark-maritime.png'),
}

/** The 7 with the lightning bolt, the favicon and footer mark. */
export const BEELDMERK: Record<BrandTone, BrandImage> = {
  varsity: generatedImage('beeldmerk-varsity.png'),
  maritime: generatedImage('beeldmerk-maritime.png'),
}

/** Tone-on-tone pattern of olive wreath and lightning 7, behind the brand bands. */
export const PATTERN: Record<BrandTone, string> = {
  varsity: '/brand/patroon-varsity.svg',
  maritime: '/brand/patroon-maritime.svg',
}

export const APP_ICONS: BrandIcon[] = [
  { ...generatedImage('icon-192.png'), purpose: 'any' },
  { ...generatedImage('icon-512.png'), purpose: 'any' },
  { ...generatedImage('icon-maskable-512.png'), purpose: 'maskable' },
]

export const OLYMPN_SPORT_WORDMARK: BrandImage = { src: '/brand/olympn-sport-wordmark-orange.png', width: 1600, height: 519 }
export const OLYMPN_BADGE: BrandImage = { src: '/brand/olympn-badge-orange.png', width: 800, height: 238 }
export const SOMETHING_IS_COMING: BrandImage = { src: '/brand/something-is-coming.webp', width: 1080, height: 1080 }
/** Behind the home page's hero: a storm cloud lit from the side, no horizon, so it sits with a model shot from above. Photo by Mila Young, CC0 (Wikimedia Commons, "Cloudy sky 1 (Unsplash)"). */
export const HERO_GROUND: BrandImage = { src: '/brand/hero-wolken.webp', width: 2400, height: 1350 }
export const MODEL_DUNE: BrandImage = { src: '/brand/model-dune.webp', width: 1176, height: 1529 }
/** Square 7ENO tile (Varsity wordmark on crimson): the schema.org organisation logo. */
export const SEVENO_TILE: BrandImage = generatedImage('7eno-tile.png')

export const SPORT_ADS: BrandVideo[] = [
  { src: '/brand/ad-dune.mp4', poster: '/brand/ad-dune-poster.jpg', width: 720, height: 1280, label: 'OLYMPN Sport ad in Dune' },
  { src: '/brand/ad-pistachio.mp4', poster: '/brand/ad-pistachio-poster.jpg', width: 720, height: 1280, label: 'OLYMPN Sport ad in Pistachio' },
]

/** Height of `image` drawn `width` wide, keeping its ratio. */
export function heightAt(image: BrandImage, width: number): number {
  return Math.round((width * image.height) / image.width)
}

/** Width of `image` drawn `height` tall, keeping its ratio. */
export function widthAt(image: BrandImage, height: number): number {
  return Math.round((height * image.width) / image.height)
}
