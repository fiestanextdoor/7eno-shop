import { readFileSync } from 'node:fs'
import path from 'node:path'

const css = readFileSync(path.join(process.cwd(), 'styles/tokens.css'), 'utf8')
const layout = readFileSync(path.join(process.cwd(), 'app/layout.tsx'), 'utf8')

/** The full block that opens with `selector {`, braces balanced. */
function block(source: string, selector: string): string {
  const start = source.indexOf(`${selector} {`)
  if (start === -1) return ''
  let depth = 0
  for (let i = source.indexOf('{', start); i < source.length; i++) {
    if (source[i] === '{') depth++
    if (source[i] === '}') {
      depth--
      if (depth === 0) return source.slice(start, i + 1)
    }
  }
  return ''
}

const root = block(css, ':root')

const TOKENS: [string, string][] = [
  ['--c-bg', '#F2F0EA'],
  ['--c-surface', '#FFFFFF'],
  ['--c-stone', '#D5D1C6'],
  ['--c-ground', '#E5E2DA'],
  ['--c-text', '#1F3550'],
  ['--c-text-muted', '#55606E'],
  ['--c-border-strong', '#7C8590'],
  ['--c-accent', '#9DB7D5'],
  ['--c-brand', '#6E1A1F'],
  ['--c-cream', '#F1E6D2'],
  ['--c-obsidian', '#141414'],
  ['--c-accent-ink', 'var(--c-brand)'],
  ['--c-live', 'var(--c-brand)'],
  ['--c-on-live', 'var(--c-cream)'],
  ['--c-live-hover', 'var(--c-obsidian)'],
  ['--c-on-live-hover', 'var(--c-cream)'],
  ['--c-inverse-bg', '#1F3550'],
  ['--c-inverse-text', '#F2F0EA'],
  ['--c-success', '#3E5A2E'],
  ['--c-error', '#A32020'],
  ['--c-focus', '#1F3550'],
  ['--c-swatch-rose-red', '#621926'],
  ['--c-swatch-pistachio', '#9CAF92'],
  ['--c-swatch-mocha', '#9E7551'],
  ['--c-swatch-obsidian', '#0E0B0B'],
  ['--c-swatch-dune', '#C3B99C'],
  ['--c-swatch-olive', '#3C3D2E'],
  ['--c-swatch-maritime', '#071429'],
  ['--f-display', "var(--font-ultra), 'Rockwell Extra Bold', Georgia, serif"],
  ['--f-body', 'var(--font-archivo), system-ui, sans-serif'],
  ['--f-label', 'var(--font-archivo), system-ui, sans-serif'],
  ['--fs-display', 'clamp(3.25rem, 7vw, 6.5rem)'],
  ['--fs-h1', 'clamp(1.875rem, 4.2vw, 3.5rem)'],
  ['--fs-h2', 'clamp(1.375rem, 2.6vw, 2rem)'],
  ['--fs-h3', 'clamp(1.375rem, 1.8vw, 1.625rem)'],
  ['--fs-body', '1rem'],
  ['--fs-small', '0.875rem'],
  ['--fs-label', '0.75rem'],
  ['--s-1', '4px'],
  ['--s-2', '8px'],
  ['--s-3', '12px'],
  ['--s-4', '16px'],
  ['--s-5', '24px'],
  ['--s-6', '32px'],
  ['--s-7', '48px'],
  ['--s-8', '64px'],
  ['--s-9', '96px'],
  ['--s-10', '128px'],
  ['--r-ui', '6px'],
  ['--r-0', 'var(--r-ui)'],
  ['--r-1', 'var(--r-ui)'],
  ['--l-gutter', '16px'],
  ['--l-grid-gap', '1px'],
  ['--l-max', '1600px'],
  ['--l-text-max', '68ch'],
  ['--l-nav', '56px'],
  ['--l-announce', '52px'],
  ['--l-chrome', 'calc(var(--l-announce) + var(--l-nav))'],
  ['--m-fast', '120ms'],
  ['--m-base', '200ms'],
  ['--m-slow', '400ms'],
  ['--m-ease', 'cubic-bezier(0.2, 0, 0, 1)'],
  ['--m-ease-out', 'cubic-bezier(0.16, 1, 0.3, 1)'],
]

describe('styles/tokens.css', () => {
  it.each(TOKENS)('defines %s as %s on :root', (name, value) => {
    expect(root).toContain(`${name}: ${value};`)
  })

  it('steps the gutter and nav height up at the spec breakpoints', () => {
    expect(block(css, '@media (min-width: 768px)')).toContain('--l-gutter: 24px;')
    expect(block(css, '@media (min-width: 1024px)')).toContain('--l-nav: 64px;')
    expect(block(css, '@media (min-width: 1200px)')).toContain('--l-gutter: 32px;')
  })

  it('collapses every duration under reduced motion', () => {
    const reduced = block(css, '@media (prefers-reduced-motion: reduce)')
    for (const name of ['--m-fast', '--m-base', '--m-slow']) {
      expect(reduced).toContain(`${name}: 0.01ms;`)
    }
  })

  it('declares only the v2 prefixes (c, f, fs, s, r, l, m)', () => {
    const declared = [...css.matchAll(/(--[a-z0-9-]+):/g)].map((m) => m[1])
    expect(declared.length).toBeGreaterThan(50)
    for (const name of declared) expect(name).toMatch(/^--(c|f|fs|s|r|l|m)-/)
  })

  it('loads Ultra for headings and Archivo with a real italic for text', () => {
    expect(layout).toMatch(/const ultra = Ultra\(\{[^}]*weight: '400'[^}]*variable: '--font-ultra'[^}]*preload: true/)
    expect(layout).toMatch(/const archivo = Archivo\(\{[^}]*style: \['normal', 'italic'\][^}]*variable: '--font-archivo'/)
    expect(layout).toContain('${ultra.variable} ${archivo.variable}')
  })

  it('never fakes a bold or an italic: Ultra has one upright weight', () => {
    expect(root).toContain('font-synthesis: none;')
    const files = ['app/not-found.module.css', 'app/page.module.css', 'components/ui/DropBlock/DropBlock.module.css']
    for (const file of files) {
      const source = readFileSync(path.join(process.cwd(), file), 'utf8')
      const rules = source.match(/\{[^{}]*font-family: var\(--f-display\)[^{}]*\}/g) ?? []
      expect(rules.length).toBeGreaterThan(0)
      for (const rule of rules) expect(rule).not.toMatch(/font-style: italic|font-weight: 900|wdth/)
    }
  })

  it('turns the accent light on dark grounds, where crimson does not read', () => {
    const dark = block(css, "[data-ground='dark']")
    expect(css).toContain("[data-tone='dark'],\n[data-ground='dark'] {")
    expect(dark).toContain('--c-live: var(--c-cream);')
    expect(dark).toContain('--c-on-live: var(--c-brand);')
    expect(dark).toContain('--c-accent-ink: var(--c-accent);')
    // The focus ring is navy elsewhere: on a dark ground it must turn light to be seen at all.
    expect(dark).toContain('--c-focus: var(--c-cream);')
  })

  it('is imported after globals.css in the root layout', () => {
    const globals = layout.indexOf("import '@/styles/globals.css'")
    const tokens = layout.indexOf("import '@/styles/tokens.css'")
    expect(globals).toBeGreaterThan(-1)
    expect(tokens).toBeGreaterThan(globals)
  })
})
