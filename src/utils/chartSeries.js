// Turns daily history into the points that a chart draws.

const TURNOVER_WINDOW_DAYS = 90
const DAY_IN_MS = 24 * 60 * 60 * 1000

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0)

export const metrics = [
  { id: 'stock', label: 'Stock on hand', kind: 'line' },
  { id: 'sold', label: 'Units sold', kind: 'bars' },
  { id: 'value', label: 'Stock value', kind: 'line' },
  { id: 'turnover', label: 'Turnover', kind: 'line' },
]

export const ranges = [
  { days: 30, label: 'Last 30 days' },
  { days: 90, label: 'Last 90 days' },
  { days: 365, label: 'Last 12 months' },
]

export function dateFromDaysAgo(daysAgo, today = new Date()) {
  return new Date(today.getTime() - daysAgo * DAY_IN_MS)
}

// Adds one or more products together, day by day. Values are at cost.
export function combineHistories(products) {
  const [first] = products

  return first.history.map(({ daysAgo }, index) => {
    const days = products.map((product) => ({
      ...product.history[index],
      unitCost: product.unitCost,
    }))

    return {
      daysAgo,
      stock: sum(days.map((day) => day.stock)),
      sold: sum(days.map((day) => day.sold)),
      value: sum(days.map((day) => day.stock * day.unitCost)),
      soldCost: sum(days.map((day) => day.sold * day.unitCost)),
    }
  })
}

// Times a year the stock would sell through, judged on the 90 days up to each day.
function turnoverAt(history, index) {
  const period = history.slice(Math.max(0, index - TURNOVER_WINDOW_DAYS + 1), index + 1)
  const averageValue = sum(period.map((day) => day.value)) / period.length
  if (averageValue === 0) return 0
  return (sum(period.map((day) => day.soldCost)) / averageValue) * (365 / period.length)
}

// Daily sales are too jagged to read over long ranges, so they are grouped.
function bucketSize(days) {
  if (days <= 30) return 1
  return days <= 90 ? 7 : 30
}

function groupSales(recent, days) {
  const size = bucketSize(days)
  const points = []

  // Work back from today so that the latest group is always a full one.
  for (let end = recent.length; end - size >= 0; end -= size) {
    const group = recent.slice(end - size, end)
    points.unshift({
      daysAgo: group.at(-1).daysAgo,
      span: size,
      value: sum(group.map((day) => day.sold)),
    })
  }

  return points
}

export function buildSeries(products, metricId, days) {
  const history = combineHistories(products)
  const start = history.length - days
  const recent = history.slice(start)

  if (metricId === 'sold') return groupSales(recent, days)

  return recent.map((day, index) => ({
    daysAgo: day.daysAgo,
    span: 1,
    value: metricId === 'turnover' ? turnoverAt(history, start + index) : day[metricId],
  }))
}
