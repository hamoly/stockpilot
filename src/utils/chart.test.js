import { describe, expect, it } from 'vitest'
import { sampleProducts } from '@/data/sampleStore'
import { buildSeries } from './chartSeries'
import { createScale, nearestPointIndex, niceStep } from './drawStockChart'

const [coffee] = sampleProducts
const unitsSold = (points) => points.reduce((total, point) => total + point.value, 0)

describe('buildSeries', () => {
  it('returns one stock reading a day, ending today', () => {
    const points = buildSeries([coffee], 'stock', 90)
    expect(points).toHaveLength(90)
    expect(points.at(-1).daysAgo).toBe(0)
    expect(points.at(-1).value).toBe(coffee.history.at(-1).stock)
  })

  it('groups sales by week over 90 days without losing any', () => {
    const points = buildSeries([coffee], 'sold', 90)
    const lastTwelveWeeks = coffee.history.slice(-84)
    expect(points).toHaveLength(12)
    expect(unitsSold(points)).toBe(lastTwelveWeeks.reduce((total, day) => total + day.sold, 0))
  })

  it('adds products together', () => {
    const together = buildSeries(sampleProducts, 'stock', 30).at(-1).value
    const separately = sampleProducts.map((product) => product.history.at(-1).stock)
    expect(together).toBe(separately.reduce((total, stock) => total + stock, 0))
  })
})

describe('chart scale', () => {
  const points = buildSeries([coffee], 'stock', 90)
  const scale = createScale({ width: 900, height: 400, points, largest: 106 })

  it('rounds the steps to friendly numbers', () => {
    expect(niceStep(106)).toBe(50)
    expect(niceStep(8)).toBe(2)
    expect(niceStep(0)).toBe(1)
  })

  it('keeps every point inside the plot', () => {
    points.forEach((point) => {
      expect(scale.x(point.daysAgo)).toBeGreaterThanOrEqual(scale.left)
      expect(scale.x(point.daysAgo)).toBeLessThanOrEqual(scale.right)
      expect(scale.y(point.value)).toBeGreaterThanOrEqual(scale.top)
      expect(scale.y(point.value)).toBeLessThanOrEqual(scale.bottom)
    })
  })

  it('finds the point under the pointer', () => {
    expect(nearestPointIndex(points, scale, 0)).toBe(0)
    expect(nearestPointIndex(points, scale, 900)).toBe(89)
    expect(nearestPointIndex(points, scale, scale.x(40))).toBe(49)
  })
})
