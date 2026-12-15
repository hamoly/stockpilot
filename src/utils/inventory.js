// The calculations behind every figure on the site. No Vue in here, so they can be
// tested on their own.

const RATE_WINDOW_DAYS = 60
const DAYS_BETWEEN_ORDERS = 14
const PACK_SIZE = 12
const SERVICE_LEVEL_Z = 1.64 // aims to avoid running out in 95% of reorder cycles
const STUCK_AFTER_DAYS = 90

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0)

function standardDeviation(numbers) {
  if (numbers.length === 0) return 0
  const mean = sum(numbers) / numbers.length
  return Math.sqrt(sum(numbers.map((number) => (number - mean) ** 2)) / numbers.length)
}

// Days with nothing on the shelf are left out. Counting them would make a best seller
// that ran out look like a slow one.
function dailySalesWhileInStock(history) {
  return history
    .slice(-RATE_WINDOW_DAYS)
    .filter((day) => day.available > 0)
    .map((day) => day.sold)
}

export function summarizeProduct(product) {
  const { history, leadTimeDays, unitCost } = product
  const inStock = history.at(-1).stock
  const dailySales = dailySalesWhileInStock(history)
  const salesRate = dailySales.length > 0 ? sum(dailySales) / dailySales.length : 0
  const safetyStock = SERVICE_LEVEL_Z * standardDeviation(dailySales) * Math.sqrt(leadTimeDays)
  const reorderPoint = Math.ceil(salesRate * leadTimeDays + safetyStock)

  const needed = salesRate * (leadTimeDays + DAYS_BETWEEN_ORDERS) + safetyStock - inStock
  const shouldOrder = salesRate > 0 && inStock <= reorderPoint
  const orderUnits = shouldOrder ? Math.ceil(needed / PACK_SIZE) * PACK_SIZE : 0

  const stuckUnits = Math.max(0, Math.round(inStock - salesRate * STUCK_AFTER_DAYS))

  return {
    id: product.id,
    name: product.name,
    image: product.image,
    leadTimeDays,
    inStock,
    salesRate,
    daysLeft: salesRate > 0 ? inStock / salesRate : Infinity,
    reorderPoint,
    orderUnits,
    stuckUnits,
    stuckCash: stuckUnits * unitCost,
    stockValue: inStock * unitCost,
  }
}

// Orders first (soonest to run out on top), then stuck cash (largest on top).
export function sortByUrgency(summaries) {
  const group = (item) => (item.orderUnits > 0 ? 0 : item.stuckCash > 0 ? 1 : 2)
  return [...summaries].sort(
    (a, b) => group(a) - group(b) || b.stuckCash - a.stuckCash || a.daysLeft - b.daysLeft,
  )
}

export function totalsFor(summaries) {
  return {
    inStock: sum(summaries.map((item) => item.inStock)),
    orderUnits: sum(summaries.map((item) => item.orderUnits)),
    stuckCash: sum(summaries.map((item) => item.stuckCash)),
    stockValue: sum(summaries.map((item) => item.stockValue)),
  }
}
