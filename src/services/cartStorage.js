import { findOffer, offerKinds } from '@/data/offers'

export const STORAGE_KEY = 'stockpilot.cart'
const VERSION = 1

export function clampQuantity(offer, quantity) {
  const whole = Math.floor(Number(quantity))
  if (!Number.isFinite(whole)) return 1
  return Math.min(offerKinds[offer.kind].maxQuantity, Math.max(1, whole))
}

// Saved data can be old or edited by hand, so only items that still make sense are kept.
function cleanItems(savedItems) {
  if (!Array.isArray(savedItems)) return []
  const items = []
  let hasPlan = false

  savedItems.forEach((saved) => {
    const offer = findOffer(saved?.id)
    const isRepeated = items.some((item) => item.id === saved?.id)
    if (!offer || isRepeated || (offer.kind === 'plan' && hasPlan)) return

    if (offer.kind === 'plan') hasPlan = true
    items.push({ id: offer.id, quantity: clampQuantity(offer, saved.quantity) })
  })

  return items
}

export function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return saved?.version === VERSION ? cleanItems(saved.items) : []
  } catch {
    // Storage is blocked, or the saved text isn't JSON.
    return []
  }
}

// Prices are left out on purpose. They always come from the catalogue, so an old cart can
// never show an old price. Returns false when the browser won't store anything.
export function saveCart(items) {
  try {
    if (items.length === 0) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, items }))
    return true
  } catch {
    return false
  }
}
