import { formatEuro } from '@/lib/money'
import { FLAT_SHIPPING_RATE, FREE_SHIPPING_THRESHOLD } from '@/lib/shipping'
import { CATEGORIES, matchesCategory } from '@/lib/shop-query'

/** One accordion section on the product page. */
export interface InfoSection {
  title: string
  lines: string[]
}

/**
 * Standard care for 7ENO's printed apparel. Printful exposes no care field,
 * so this is the recommended care for DTF and all-over prints (moved from the
 * old ProductDetail).
 */
export const CARE_INSTRUCTIONS = [
  'Koud wassen in de machine, binnenstebuiten, fijnwasprogramma',
  'Gebruik een mild wasmiddel, niet bleken',
  'Drogen in de droger op lage temperatuur of ophangen',
  'Niet strijken op de print',
  'Niet chemisch reinigen',
]

/** "Hoodies": the shop category, used as the size guide title. */
export function categoryLabel(name: string): string {
  return CATEGORIES.find((c) => matchesCategory(name, c.value))?.label ?? 'Product'
}

/** Only what the product name itself says about the fit; no invented claims. */
export function fitFromName(name: string): string | null {
  if (/\boversized\b/i.test(name)) return 'Oversized: ruim in het lijf en de mouwen.'
  if (/\brelaxed\b/i.test(name)) return 'Relaxed: iets losser gesneden.'
  return null
}

export interface ProductInfoInput {
  productName: string
  materials: string[]
  modelNote?: string
  dropTitle: string
  editionLabel: string
}

/** Details, Pasvorm, Verzending en retourneren (spec section 5). */
export function productInfoSections({
  productName,
  materials,
  modelNote,
  dropTitle,
  editionLabel,
}: ProductInfoInput): InfoSection[] {
  const fit = [fitFromName(productName), modelNote ?? null, 'Lichaamsmaten per maat staan in de maattabel.'].filter(
    (line): line is string => line !== null
  )
  return [
    {
      title: 'Details',
      lines: [`${dropTitle}, ${editionLabel}. Op bestelling gemaakt door 7ENO, Abra Entertainment.`, ...materials, ...CARE_INSTRUCTIONS],
    },
    { title: 'Pasvorm', lines: fit },
    {
      title: 'Verzending en retourneren',
      lines: [
        `Verzending kost ${formatEuro(FLAT_SHIPPING_RATE)}, gratis vanaf €${FREE_SHIPPING_THRESHOLD.toFixed(0)}.`,
        'Op bestelling gemaakt: levering in 5 tot 10 werkdagen.',
        'Retourneren kan binnen 14 dagen, zie het retourbeleid.',
      ],
    },
  ]
}
