// Builds the brand files in public/brand (and app/apple-icon.png and
// app/favicon.ico) from the 2027 house style in docs/brand/huisstijl-v2027.
// Deterministic: run it again after a source changes, with `npm run brand:assets`.
// The sources are final exports, so this only resizes and composes; nothing is redrawn.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = process.cwd()
const SRC = path.join(ROOT, 'docs/brand/huisstijl-v2027')
const OUT = path.join(ROOT, 'public/brand')
// Varsity is the brand (logo, icons); Maritime is the calm base of the site.
const CRIMSON = '#6E1A1F'
const COLLECTIONS = ['varsity', 'maritime']

/** File name to pixel size, written to lib/brand-assets.json for lib/brand.ts. */
const sizes = {}

async function save(name, pipeline) {
  const info = await pipeline.png({ compressionLevel: 9 }).toFile(path.join(OUT, name))
  sizes[name] = { width: info.width, height: info.height }
}

/** Wordmark and mark with their outline and shadow, on a transparent ground. */
async function logos() {
  for (const name of COLLECTIONS) {
    await save(`7eno-wordmark-${name}.png`, sharp(path.join(SRC, `woordmerk/7ENO_woordmerk_${name}.png`)).resize({ width: 720 }))
    // The hero shows the wordmark across the screen: the source at full size, so it stays sharp on a wide monitor.
    if (name === 'varsity') await save('7eno-wordmark-varsity-xl.png', sharp(path.join(SRC, 'woordmerk/7ENO_woordmerk_varsity.png')))
    await save(`beeldmerk-${name}.png`, sharp(path.join(SRC, `beeldmerk/7ENO_beeldmerk_${name}.png`)).resize({ height: 512 }))
  }
}

/** `markFile` centred on a crimson square; `share` is the mark height over the side. */
async function square(markFile, size, share) {
  const mark = await sharp(markFile).resize({ height: Math.round(size * share) }).png().toBuffer()
  return sharp({ create: { width: size, height: size, channels: 4, background: CRIMSON } }).composite([{ input: mark, gravity: 'center' }])
}

async function icon(file, size, share) {
  const info = await (await square(path.join(OUT, 'beeldmerk-varsity.png'), size, share)).png({ compressionLevel: 9 }).toFile(file)
  return { width: info.width, height: info.height }
}

/**
 * app/favicon.ico: the one-colour cream mark on crimson at 16, 32 and 48 px
 * (the outline and shadow turn to mud that small), stored as PNG frames in a
 * minimal ICO container (ICONDIR, one ICONDIRENTRY per frame, then the PNG
 * payloads). Every current browser reads PNG-in-ICO.
 */
async function favicon(file, sides) {
  const frames = []
  for (const side of sides) {
    frames.push(await (await square(path.join(SRC, 'eenkleur/7ENO_beeldmerk_cream.png'), side, 0.74)).png({ compressionLevel: 9 }).toBuffer())
  }
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type 1: icon
  header.writeUInt16LE(frames.length, 4)
  const entries = Buffer.alloc(16 * frames.length)
  let offset = header.length + entries.length
  frames.forEach((png, i) => {
    const at = i * 16
    const side = sides[i]
    entries.writeUInt8(side >= 256 ? 0 : side, at) // width, 0 means 256
    entries.writeUInt8(side >= 256 ? 0 : side, at + 1) // height
    entries.writeUInt8(0, at + 2) // no palette
    entries.writeUInt8(0, at + 3) // reserved
    entries.writeUInt16LE(1, at + 4) // colour planes
    entries.writeUInt16LE(32, at + 6) // bits per pixel
    entries.writeUInt32LE(png.length, at + 8)
    entries.writeUInt32LE(offset, at + 12)
    offset += png.length
  })
  await writeFile(file, Buffer.concat([header, entries, ...frames]))
}

/** Square tile for schema.org and social cards: the Varsity wordmark on crimson. */
async function tile() {
  const mark = await sharp(path.join(OUT, '7eno-wordmark-varsity.png')).resize({ width: 520 }).png().toBuffer()
  await save('7eno-tile.png', sharp({ create: { width: 750, height: 750, channels: 4, background: CRIMSON } }).composite([{ input: mark, gravity: 'center' }]))
}

/**
 * Pattern of olive wreath and lightning 7 for behind the brand bands, as a
 * tile that repeats without a seam. The source is a 1920x1080 composition
 * that cuts shapes at its edges, so repeating it slices wreaths in half. Its
 * grid repeats every 880 px across and 720 px down (two rows, the second
 * shifted by 220 px), so one tile of that size holds the whole pattern. The
 * source lights up a few shapes in cream; behind text those would fight the
 * copy, so every shape gets the darker tone and the pattern stays tone on tone.
 */
async function patterns() {
  const GROUND = { varsity: '#6E1A1F', maritime: '#1F3550' }
  const TONE = { varsity: '#5A1418', maritime: '#18293F' }
  const TILE = { width: 880, height: 720 }
  // Centres of the shapes inside one tile, read off the source grid.
  const WREATHS = [[720, 480], [60, 120]]
  const SEVENS = [[280, 480], [500, 120]]
  for (const name of COLLECTIONS) {
    const svg = await readFile(path.join(SRC, `patroon/7ENO_patroon_olijf_bliksem7_${name}_16x9.svg`), 'utf8')
    const defs = /<defs>.*?<\/defs>/s.exec(svg)?.[0]
    if (!defs || !defs.includes('id="o"') || !defs.includes('id="s"')) throw new Error(`No wreath and 7 symbols in the ${name} pattern; check the source`)
    const uses = []
    // Draw every shape nine times, one tile apart, so what leaves one edge enters at the other.
    for (const dx of [-TILE.width, 0, TILE.width]) {
      for (const dy of [-TILE.height, 0, TILE.height]) {
        for (const [x, y] of WREATHS) uses.push(`<use href="#o" x="${x - 190 + dx}" y="${y - 190 + dy}" width="380" height="380"/>`)
        for (const [x, y] of SEVENS) uses.push(`<use href="#s" x="${x - 87.1 + dx}" y="${y - 125 + dy}" width="174.2" height="250"/>`)
      }
    }
    const tile =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE.width}" height="${TILE.height}" viewBox="0 0 ${TILE.width} ${TILE.height}">` +
      `${defs}<rect width="${TILE.width}" height="${TILE.height}" fill="${GROUND[name]}"/><g fill="${TONE[name]}">${uses.join('')}</g></svg>`
    await writeFile(path.join(OUT, `patroon-${name}.svg`), tile)
  }
}

await mkdir(OUT, { recursive: true })
await logos()
await tile()
await patterns()
sizes['icon-192.png'] = await icon(path.join(OUT, 'icon-192.png'), 192, 0.66)
sizes['icon-512.png'] = await icon(path.join(OUT, 'icon-512.png'), 512, 0.66)
// Maskable icons are cropped to a circle of 80% of the side: keep the mark at half.
sizes['icon-maskable-512.png'] = await icon(path.join(OUT, 'icon-maskable-512.png'), 512, 0.5)
await icon(path.join(ROOT, 'app/apple-icon.png'), 180, 0.66)
await favicon(path.join(ROOT, 'app/favicon.ico'), [16, 32, 48])

const sorted = Object.fromEntries(Object.entries(sizes).sort(([a], [b]) => a.localeCompare(b)))
await writeFile(path.join(ROOT, 'lib/brand-assets.json'), `${JSON.stringify(sorted, null, 2)}\n`)
console.log(`Wrote ${Object.keys(sorted).length} files to public/brand, app/apple-icon.png, app/favicon.ico and lib/brand-assets.json`)
