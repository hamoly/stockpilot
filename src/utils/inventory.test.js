import { describe, expect, it } from 'vitest'
import { sortByUrgency, summarizeProduct, totalsFor } from './inventory'

// Builds a history from a list of daily sales. `available` is the stock before any sale.
function makeProduct({ sales, available, stock, unitCost = 10, leadTimeDays = 10 }) {
  const history = sales.map((sold, index) => ({
    daysAgo: sales.length - 1 - index,
    available: Array.isArray(available) ? available[index] : available,
    sold,
    stock,
  }))
  return { id: 'test', name: 'Test', image: '', unitCost, leadTimeDays, history }
}

const repeat = (value, times) => Array(times).fill(value)

describe('summarizeProduct', () => {
  it('works out the sales rate, days left and stock value', () => {
    const summary = summarizeProduct(makeProduct({ sales: repeat(2, 60), available: 50, stock: 40 }))
    expect(summary.salesRate).toBe(2)
    expect(summary.daysLeft).toBe(20)
    expect(summary.stockValue).toBe(400)
  })

  it('leaves days without stock out of the sales rate', () => {
    const summary = summarizeProduct(
      makeProduct({
        sales: [...repeat(2, 30), ...repeat(0, 30)],
        available: [...repeat(50, 30), ...repeat(0, 30)],
        stock: 0,
      }),
    )
    expect(summary.salesRate).toBe(2)
  })

  it('recommends an order in full packs once stock reaches the reorder point', () => {
    // Steady sales need no safety stock: 2 a day for 10 days is a reorder point of 20.
    // Covering 24 days takes 48 units. 20 are left, so 28 are needed, or 3 packs of 12.
    const summary = summarizeProduct(makeProduct({ sales: repeat(2, 60), available: 50, stock: 20 }))
    expect(summary.reorderPoint).toBe(20)
    expect(summary.orderUnits).toBe(36)
  })

  it('does not recommend an order above the reorder point', () => {
    const summary = summarizeProduct(makeProduct({ sales: repeat(2, 60), available: 50, stock: 21 }))
    expect(summary.orderUnits).toBe(0)
  })

  it('counts stock beyond 90 days of sales as stuck', () => {
    const summary = summarizeProduct(
      makeProduct({ sales: repeat(1, 60), available: 300, stock: 300, unitCost: 8 }),
    )
    expect(summary.stuckUnits).toBe(210)
    expect(summary.stuckCash).toBe(1680)
  })

  it('treats a product that never sells as entirely stuck', () => {
    const summary = summarizeProduct(makeProduct({ sales: repeat(0, 60), available: 5, stock: 5 }))
    expect(summary.daysLeft).toBe(Infinity)
    expect(summary.stuckUnits).toBe(5)
    expect(summary.orderUnits).toBe(0)
  })
})

describe('sortByUrgency', () => {
  it('puts orders first, then stuck cash, then everything else', () => {
    const sorted = sortByUrgency([
      { id: 'fine', orderUnits: 0, stuckCash: 0, daysLeft: 40 },
      { id: 'stuck', orderUnits: 0, stuckCash: 500, daysLeft: 300 },
      { id: 'order soon', orderUnits: 12, stuckCash: 0, daysLeft: 9 },
      { id: 'order first', orderUnits: 12, stuckCash: 0, daysLeft: 2 },
    ])
    expect(sorted.map((item) => item.id)).toEqual(['order first', 'order soon', 'stuck', 'fine'])
  })
})

describe('totalsFor', () => {
  it('adds up the products', () => {
    const product = { inStock: 2, orderUnits: 12, stuckCash: 5, stockValue: 20 }
    expect(totalsFor([product, product])).toEqual({
      inStock: 4,
      orderUnits: 24,
      stuckCash: 10,
      stockValue: 40,
    })
  })
})
