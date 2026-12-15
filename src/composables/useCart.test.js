import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { loadCart, STORAGE_KEY } from '@/services/cartStorage'
import { useCart } from './useCart'

const cart = useCart()
const savedCart = () => JSON.parse(localStorage.getItem(STORAGE_KEY))

beforeEach(async () => {
  cart.clearCart()
  await nextTick()
})

describe('useCart', () => {
  it('works out subtotals and the total', () => {
    cart.addToCart('growth')
    cart.setQuantity('growth', 3)
    cart.addToCart('guided-onboarding')
    expect(cart.lines.value.map((line) => line.subtotal)).toEqual([177, 249])
    expect(cart.total.value).toBe(426)
  })

  it('adds one more when the item is already in the cart', () => {
    cart.addToCart('stock-review')
    cart.addToCart('stock-review')
    expect(cart.quantityOf('stock-review')).toBe(2)
  })

  it('replaces one plan with another', () => {
    cart.addToCart('starter')
    cart.addToCart('growth')
    expect(cart.lines.value.map((line) => line.id)).toEqual(['growth'])
  })

  it('keeps quantities between 1 and the limit', () => {
    cart.addToCart('stock-review')
    cart.setQuantity('stock-review', 999)
    expect(cart.quantityOf('stock-review')).toBe(10)
    cart.setQuantity('stock-review', 0)
    expect(cart.quantityOf('stock-review')).toBe(1)
  })

  it('saves every change and deletes the saved cart when cleared', async () => {
    cart.addToCart('starter')
    await nextTick()
    expect(savedCart()).toEqual({ version: 1, items: [{ id: 'starter', quantity: 1 }] })

    cart.setQuantity('starter', 6)
    await nextTick()
    expect(savedCart().items).toEqual([{ id: 'starter', quantity: 6 }])

    cart.removeFromCart('starter')
    await nextTick()
    expect(localStorage.getItem(STORAGE_KEY)).toBe(null)
  })
})

describe('loadCart', () => {
  it('restores what was saved', () => {
    const items = [{ id: 'growth', quantity: 2 }]
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, items }))
    expect(loadCart()).toEqual(items)
  })

  it('ignores text that is not JSON', () => {
    localStorage.setItem(STORAGE_KEY, 'not json')
    expect(loadCart()).toEqual([])
  })

  it('drops unknown items, repeats and a second plan', () => {
    const items = [
      { id: 'growth', quantity: '9999' },
      { id: 'starter', quantity: 1 },
      { id: 'no-longer-sold', quantity: 1 },
      { id: 'stock-review' },
      { id: 'stock-review', quantity: 4 },
    ]
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, items }))
    expect(loadCart()).toEqual([
      { id: 'growth', quantity: 24 },
      { id: 'stock-review', quantity: 1 },
    ])
  })
})
