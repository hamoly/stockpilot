// A made-up pantry store. Each product's year of sales is simulated from a fixed
// seed, so the numbers are the same on every visit.
// `deliveries` maps "days ago" to the units that arrived that day.

const DAYS = 365

const catalogue = [
  {
    id: 'dark-roast-coffee',
    name: 'Dark roast coffee',
    unitCost: 8.5,
    leadTimeDays: 21,
    dailyDemand: 1.8,
    seed: 31,
    deliveries: { 364: 100, 318: 84, 272: 84, 226: 84, 180: 84, 134: 84, 88: 72, 37: 108 },
  },
  {
    id: 'olive-oil',
    name: 'Olive oil',
    unitCost: 9,
    leadTimeDays: 30,
    dailyDemand: 0.8,
    seed: 61,
    deliveries: { 364: 90, 270: 84, 180: 84, 100: 240 },
  },
  {
    id: 'earl-grey-tea',
    name: 'Earl Grey tea',
    unitCost: 4.2,
    leadTimeDays: 21,
    dailyDemand: 1.2,
    seed: 89,
    deliveries: { 364: 84, 300: 72, 240: 72, 180: 72, 120: 72, 62: 72, 20: 72 },
  },
  {
    id: 'wildflower-honey',
    name: 'Wildflower honey',
    unitCost: 6.75,
    leadTimeDays: 14,
    dailyDemand: 0.9,
    seed: 18,
    deliveries: { 364: 60, 300: 60, 240: 48, 180: 60, 120: 48, 66: 48 },
  },
  {
    id: 'sea-salt-flakes',
    name: 'Sea salt flakes',
    unitCost: 3.1,
    leadTimeDays: 30,
    dailyDemand: 0.4,
    seed: 46,
    deliveries: { 364: 60, 220: 48, 110: 240 },
  },
  {
    id: 'maple-syrup',
    name: 'Maple syrup',
    unitCost: 11.2,
    leadTimeDays: 10,
    dailyDemand: 1.5,
    seed: 12,
    deliveries: { 364: 72, 320: 72, 272: 72, 224: 72, 176: 72, 128: 72, 80: 72, 28: 84 },
  },
  {
    id: 'rolled-oats',
    name: 'Rolled oats',
    unitCost: 2.9,
    leadTimeDays: 7,
    dailyDemand: 2.4,
    seed: 22,
    deliveries: { 364: 120, 315: 120, 265: 120, 215: 120, 165: 120, 115: 120, 65: 120, 18: 144 },
  },
  {
    id: 'chili-crisp',
    name: 'Chili crisp',
    unitCost: 5.4,
    leadTimeDays: 28,
    dailyDemand: 1.1,
    seed: 34,
    deliveries: { 364: 60, 312: 60, 258: 60, 204: 60, 150: 60, 96: 60, 42: 60 },
  },
  {
    id: 'fig-jam',
    name: 'Fig jam',
    unitCost: 4.8,
    leadTimeDays: 21,
    dailyDemand: 0.3,
    seed: 41,
    deliveries: { 364: 48, 230: 36, 95: 156 },
  },
  {
    id: 'basmati-rice',
    name: 'Basmati rice',
    unitCost: 3.6,
    leadTimeDays: 30,
    dailyDemand: 1.6,
    seed: 146,
    deliveries: { 364: 96, 305: 96, 245: 96, 185: 96, 125: 96, 68: 96, 24: 120 },
  },
  {
    id: 'hot-chocolate',
    name: 'Hot chocolate',
    unitCost: 6.2,
    leadTimeDays: 21,
    dailyDemand: 0.2,
    seed: 8,
    deliveries: { 364: 36, 200: 24, 75: 168 },
  },
  {
    id: 'almond-butter',
    name: 'Almond butter',
    unitCost: 7.9,
    leadTimeDays: 14,
    dailyDemand: 1.3,
    seed: 10,
    deliveries: { 364: 72, 310: 72, 256: 72, 202: 72, 148: 72, 94: 72, 30: 108 },
  },
]

// A small seeded random number generator (mulberry32).
function createRandom(seed) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

// How many units shoppers want in one day: a Poisson draw around the average.
function drawDemand(random, average) {
  const limit = Math.exp(-average)
  let units = 0
  let product = random()
  while (product > limit) {
    units += 1
    product *= random()
  }
  return units
}

// One entry per day, oldest first. The last entry is today.
export function simulateYear({ dailyDemand, seed, deliveries }) {
  const random = createRandom(seed)
  let stock = 0

  return Array.from({ length: DAYS }, (_, index) => {
    const daysAgo = DAYS - 1 - index
    const available = stock + (deliveries[daysAgo] ?? 0)
    const sold = Math.min(available, drawDemand(random, dailyDemand))
    stock = available - sold
    return { daysAgo, available, sold, stock }
  })
}

export const sampleProducts = catalogue.map((product) => ({
  id: product.id,
  name: product.name,
  unitCost: product.unitCost,
  leadTimeDays: product.leadTimeDays,
  image: `/images/products/${product.id}.svg`,
  history: simulateYear(product),
}))
