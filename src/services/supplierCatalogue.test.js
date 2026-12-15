import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanProduct, fetchProducts } from './supplierCatalogue'

const rawProduct = {
  id: 34,
  title: ' Nescafe Coffee ',
  description: 'Quality coffee.',
  category: 'kitchen-accessories',
  price: 7.99,
  rating: 4.82,
  stock: 57,
  minimumOrderQuantity: 8,
  shippingInformation: 'Ships in 1-2 business days',
  thumbnail: 'https://cdn.dummyjson.com/coffee/thumbnail.webp',
  images: ['https://cdn.dummyjson.com/coffee/1.webp'],
}

function answerWith(body, { ok = true, status = 200 } = {}) {
  const fetchMock = vi.fn(async () => ({ ok, status, json: async () => body }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const search = (text) => fetchProducts(text, new AbortController().signal)

afterEach(() => vi.unstubAllGlobals())

describe('cleanProduct', () => {
  it('keeps the fields the page needs', () => {
    const product = cleanProduct(rawProduct)
    expect(product.name).toBe('Nescafe Coffee')
    expect(product.category).toBe('Kitchen accessories')
    expect(product.minimumOrder).toBe(8)
    expect(product.image).toBe('https://cdn.dummyjson.com/coffee/1.webp')
  })

  it('refuses images from anywhere else', () => {
    const product = cleanProduct({
      ...rawProduct,
      thumbnail: 'javascript:alert(1)',
      images: ['https://dummyjson.com.evil.example/1.webp'],
    })
    expect(product.thumbnail).toBe('')
    expect(product.image).toBe('')
  })

  it('replaces wrong types with safe values', () => {
    const product = cleanProduct({ id: 1, title: 'Tea', price: 'free', stock: -4, images: 'none' })
    expect(product.price).toBe(0)
    expect(product.stock).toBe(0)
    expect(product.minimumOrder).toBe(1)
    expect(product.category).toBe('Other')
  })

  it('rejects a product without an id or a name', () => {
    expect(cleanProduct({ title: 'Tea' })).toBe(null)
    expect(cleanProduct({ id: 1, title: '  ' })).toBe(null)
    expect(cleanProduct(null)).toBe(null)
  })
})

describe('fetchProducts', () => {
  it('sends the search text safely and leaves out unusable products', async () => {
    const fetchMock = answerWith({ products: [rawProduct, null, { id: 2 }] })
    const products = await search('tea & honey')
    const url = fetchMock.mock.calls[0][0]
    expect(url.pathname).toBe('/products/search')
    expect(url.searchParams.get('q')).toBe('tea & honey')
    expect(products).toHaveLength(1)
  })

  it('loads the whole catalogue when there is no search text', async () => {
    const fetchMock = answerWith({ products: [] })
    await search('')
    expect(fetchMock.mock.calls[0][0].pathname).toBe('/products')
  })

  it('reports a server error', async () => {
    answerWith({}, { ok: false, status: 503 })
    await expect(search('')).rejects.toThrow('503')
  })

  it('reports an answer in the wrong shape', async () => {
    answerWith({ message: 'hello' })
    await expect(search('')).rejects.toThrow('unexpected')
  })
})
