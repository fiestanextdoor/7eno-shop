/**
 * Storefront lock, read by proxy.ts: while isShopLocked() is true every page
 * redirects to /coming-soon, which shows only the teaser video. The owner can
 * still browse with ?preview=SITE_PREVIEW_KEY. Set SHOP_LOCKED to false and
 * deploy to open the shop again.
 */
const SHOP_LOCKED = true

export function isShopLocked(): boolean {
  return SHOP_LOCKED
}
