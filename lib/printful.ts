import type {
  SyncProduct,
  SyncVariant,
  PrintfulProductDetail,
  PrintfulListResponse,
  PrintfulDetailResponse,
  PrintfulShippingRate,
} from '@/types/printful'

const PRINTFUL_BASE = 'https://api.printful.com'

export function buildPrintfulHeaders(apiKey: string): Record<string, string> {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  }
}

function getApiKey(): string {
  const key = process.env.PRINTFUL_API_KEY
  if (!key) throw new Error('PRINTFUL_API_KEY is not set')
  return key
}

function buildHeaders(apiKey: string): Record<string, string> {
  const headers: Record<string, string> = buildPrintfulHeaders(apiKey)
  const storeId = process.env.PRINTFUL_STORE_ID
  if (storeId) headers['X-PF-Store-Id'] = storeId
  return headers
}

export async function getStores(): Promise<{ id: number; name: string; type: string }[]> {
  const res = await fetch(`${PRINTFUL_BASE}/stores`, {
    headers: buildPrintfulHeaders(getApiKey()),
    next: { revalidate: 3600 },
  })
  if (!res.ok) return []
  const data = await res.json()
  return data.result ?? []
}

export async function getProducts(): Promise<SyncProduct[]> {
  const limit = 100
  const all: SyncProduct[] = []
  let offset = 0

  while (true) {
    const res = await fetch(
      `${PRINTFUL_BASE}/store/products?limit=${limit}&offset=${offset}`,
      // Short TTL on the product LIST so newly published or deleted products
      // show up / disappear within a few minutes instead of a stale hour. The
      // per-product detail below keeps the 1h cache (details rarely change).
      { headers: buildHeaders(getApiKey()), next: { revalidate: 300 } }
    )
    if (!res.ok) throw new Error(`Printful error: ${res.status}`)
    const data: PrintfulListResponse<SyncProduct> = await res.json()
    all.push(...data.result)
    if (all.length >= data.paging.total) break
    offset += limit
  }

  return all
}

export async function getProduct(id: string): Promise<PrintfulProductDetail> {
  const res = await fetch(`${PRINTFUL_BASE}/store/products/${id}`, {
    headers: buildHeaders(getApiKey()),
    next: { revalidate: 3600 },
  })
  if (!res.ok) throw new Error(`Printful error: ${res.status}`)
  const data: PrintfulDetailResponse<PrintfulProductDetail> = await res.json()
  return data.result
}

/**
 * Fetch a Printful catalog/size-guide endpoint resiliently. These power the
 * US→EU footwear conversion shown on the homepage "Latest Drop" and the product
 * pages. A heavy page build can rate-limit them, and a cached failure would
 * strip the EU sizes from a footwear page for the whole cache window (this is
 * exactly why the homepage loafers could show US sizes while the detail page
 * showed EU). So we read a short-lived cache on the happy path and, on any
 * failure, retry with the cache bypassed before giving up. Returns parsed JSON,
 * or null when every attempt failed.
 */
async function fetchCatalogJson(path: string): Promise<unknown> {
  try {
    const cached = await fetch(`${PRINTFUL_BASE}${path}`, {
      headers: buildHeaders(getApiKey()),
      next: { revalidate: 3600 },
    })
    if (cached.ok) return await cached.json()
  } catch {
    // fall through to uncached retries
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)))
    try {
      const res = await fetch(`${PRINTFUL_BASE}${path}`, {
        headers: buildHeaders(getApiKey()),
        cache: 'no-store',
      })
      if (res.ok) return await res.json()
    } catch {
      // retry
    }
  }
  return null
}

/** Resolve the Printful catalog product id behind a sync variant's catalog variant id. */
export async function getCatalogProductId(catalogVariantId: number): Promise<number | null> {
  const data = (await fetchCatalogJson(`/products/variant/${catalogVariantId}`)) as
    | { result?: { product?: { id?: number } } }
    | null
  return data?.result?.product?.id ?? null
}

/**
 * Detects footwear (numeric sizes) from a product's variants and returns its
 * US→EU size map; {} for non-footwear. Shared by the product page and homepage.
 */
export async function getEuSizeMapForProduct(variants: SyncVariant[]): Promise<Record<string, string>> {
  const sizeValues = variants.map((v) => v.size).filter(Boolean)
  const isFootwear = sizeValues.length > 0 && sizeValues.every((s) => /^\d+(\.5)?$/.test(s))
  if (!isFootwear || !variants[0]?.variant_id) return {}
  const catalogProductId = await getCatalogProductId(variants[0].variant_id)
  if (!catalogProductId) return {}
  return getEuSizeMap(catalogProductId)
}

/**
 * Maps a footwear product's US sizes to EU sizes using Printful's official size
 * guide (the "Europe" column), e.g. { "9": "42.5", "7": "40" }. Returns {} for
 * non-footwear or on error so callers fall back to the raw size.
 */
export async function getEuSizeMap(catalogProductId: number): Promise<Record<string, string>> {
  const data = (await fetchCatalogJson(`/products/${catalogProductId}/sizes`)) as
    | {
        result?: {
          size_tables?: Array<{
            measurements?: Array<{
              type_label?: string
              values?: Array<{ size: string | number; value: string | number }>
            }>
          }>
        }
      }
    | null
  const tables = data?.result?.size_tables ?? []
  const map: Record<string, string> = {}
  for (const table of tables) {
    for (const measurement of table.measurements ?? []) {
      if (measurement.type_label === 'Europe') {
        for (const v of measurement.values ?? []) map[String(v.size)] = String(v.value)
      }
    }
  }
  return map
}

/**
 * Material/spec bullets from a Printful catalog product's description (the lines
 * that start with "•", e.g. "100% combed ring-spun cotton"). Printful exposes no
 * dedicated care field, so these feed the "Material" part of the care block.
 */
export async function getProductMaterials(catalogProductId: number): Promise<string[]> {
  const data = (await fetchCatalogJson(`/products/${catalogProductId}`)) as
    | { result?: { product?: { description?: string } } }
    | null
  const desc = data?.result?.product?.description ?? ''
  return desc
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('•'))
    .map((l) => l.replace(/^•\s*/, '').trim())
    .filter(Boolean)
}

export interface SizeGuide {
  unit: string
  sizes: string[]
  rows: { label: string; values: Record<string, string> }[]
}

/** Printful names its measurements in English; the size tables show them in Dutch. */
const MEASUREMENT_LABEL_NL: Record<string, string> = {
  Length: 'Lengte',
  Chest: 'Borst',
  Width: 'Breedte',
  'Sleeve length': 'Mouwlengte',
  Waist: 'Taille',
  Hips: 'Heupen',
}

/**
 * A size guide for apparel, built from Printful's "measure yourself" body
 * measurements. Printful reports inches; we convert to cm for the EU audience.
 * Ranges (e.g. chest 34-37") become "86-94". Optionally filtered to the sizes a
 * product actually offers so the guide matches the buyable options.
 */
export async function getSizeGuide(
  catalogProductId: number,
  allowedSizes?: string[]
): Promise<SizeGuide | null> {
  const data = (await fetchCatalogJson(`/products/${catalogProductId}/sizes`)) as
    | {
        result?: {
          available_sizes?: string[]
          size_tables?: Array<{
            type?: string
            measurements?: Array<{
              type_label?: string
              values?: Array<{
                size: string | number
                value?: string | number
                min_value?: string | number
                max_value?: string | number
              }>
            }>
          }>
        }
      }
    | null

  const tables = data?.result?.size_tables ?? []
  if (tables.length === 0) return null
  // Prefer body measurements ("measure yourself") so customers can pick a size.
  const table = tables.find((t) => t.type === 'measure_yourself') ?? tables[0]
  const measurements = table?.measurements ?? []
  if (measurements.length === 0) return null

  // Printful sometimes sends a dash or text where a number belongs: that is an empty cell, not "NaN".
  const toCm = (inch: string | number): string => {
    const cm = Math.round(Number(inch) * 2.54)
    return Number.isFinite(cm) ? String(cm) : ''
  }
  const cell = (v: { value?: string | number; min_value?: string | number; max_value?: string | number }) => {
    if (v.value !== undefined && v.value !== null && v.value !== '') return toCm(v.value)
    if (v.min_value !== undefined && v.max_value !== undefined) {
      const [min, max] = [toCm(v.min_value), toCm(v.max_value)]
      return min && max ? `${min}-${max}` : min || max
    }
    return ''
  }

  let sizes = data?.result?.available_sizes ?? []
  if (sizes.length === 0) sizes = (measurements[0].values ?? []).map((v) => String(v.size))
  if (allowedSizes && allowedSizes.length) {
    const allow = new Set(allowedSizes)
    sizes = sizes.filter((s) => allow.has(s))
  }
  if (sizes.length === 0) return null

  const rows = measurements.map((m) => {
    const byVal: Record<string, string> = {}
    for (const v of m.values ?? []) byVal[String(v.size)] = cell(v)
    const values: Record<string, string> = {}
    for (const s of sizes) values[s] = byVal[s] ?? ''
    return { label: MEASUREMENT_LABEL_NL[m.type_label ?? ''] ?? m.type_label ?? '', values }
  })

  return { unit: 'cm', sizes, rows }
}

/**
 * Resolves a set of store product ids to a lookup keyed by sync variant id,
 * carrying the authoritative variant (price, catalog variant_id, currency) and
 * its product name. Shared by the checkout and shipping-rates routes so prices
 * and shipping are always derived server-side, never trusted from the client.
 */
export async function buildVariantLookup(
  productIds: number[]
): Promise<Map<number, { productName: string; variant: SyncVariant }>> {
  const unique = [...new Set(productIds)]
  const details = await Promise.all(unique.map((id) => getProduct(String(id))))
  const lookup = new Map<number, { productName: string; variant: SyncVariant }>()
  for (const detail of details) {
    for (const variant of detail.sync_variants) {
      lookup.set(variant.id, { productName: detail.sync_product.name, variant })
    }
  }
  return lookup
}

export interface PrintfulOrderRecipient {
  name: string
  email: string
  address1: string
  city: string
  state_code: string
  country_code: string
  zip: string
}

export interface PrintfulOrderItem {
  sync_variant_id: number
  quantity: number
}

export interface ShippingRateRecipient {
  address1: string
  city: string
  country_code: string
  zip: string
  state_code?: string
}

export interface ShippingRateItem {
  // Shipping rates require the catalog variant_id, NOT the sync_variant_id used
  // for order creation.
  variant_id: number
  quantity: number
}

export async function getShippingRates(
  recipient: ShippingRateRecipient,
  items: ShippingRateItem[],
  currency = 'EUR'
): Promise<PrintfulShippingRate[]> {
  const res = await fetch(`${PRINTFUL_BASE}/shipping/rates`, {
    method: 'POST',
    headers: buildHeaders(getApiKey()),
    body: JSON.stringify({ recipient, items, currency }),
  })
  const data = await res.json()
  if (!res.ok) {
    const reason = typeof data?.result === 'string' ? data.result : `status ${res.status}`
    throw new Error(`Printful shipping rates failed: ${reason}`)
  }
  return Array.isArray(data.result) ? data.result : []
}

/**
 * Whether paid orders should be auto-submitted to Printful for fulfillment
 * (skipping the manual draft/confirm step). Off by default so orders stay as
 * deletable drafts during testing. Requires a payment method or Printful Wallet
 * balance configured in Printful billing, otherwise the confirmed order cannot
 * be charged. Enable with PRINTFUL_AUTO_CONFIRM=true.
 */
export function isAutoConfirmEnabled(): boolean {
  return process.env.PRINTFUL_AUTO_CONFIRM === 'true'
}

export async function createOrder(
  recipient: PrintfulOrderRecipient,
  items: PrintfulOrderItem[],
  shippingMethodId?: string
): Promise<{ id: number }> {
  // Bewust GEEN external_id. Printful begrenst dat veld op 32 tekens en een
  // live Stripe-sessie-id is er 66, dus elke order werd geweigerd met
  // "Invalid External ID specified" (400) en bereikte Printful nooit. De
  // status-webhook matcht daarom op printful_order_id; zie
  // app/api/printful-webhook/route.ts, dat daar al op terugvalt.
  //
  // confirm=1 submits the order straight to fulfillment; without it Printful
  // keeps the order as a draft awaiting manual confirmation in the dashboard.
  const url = `${PRINTFUL_BASE}/orders${isAutoConfirmEnabled() ? '?confirm=1' : ''}`
  const res = await fetch(url, {
    method: 'POST',
    headers: buildPrintfulHeaders(getApiKey()),
    body: JSON.stringify({
      recipient,
      items,
      ...(shippingMethodId ? { shipping: shippingMethodId } : {}),
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Printful order failed: ${res.status} ${err}`)
  }
  const data = await res.json()
  return data.result
}
