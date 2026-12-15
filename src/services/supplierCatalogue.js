// Reads the public DummyJSON product API: https://dummyjson.com/docs/products
// Nothing it returns is trusted. Every field is checked before the page uses it.

const API_URL = 'https://dummyjson.com/products'
const TIMEOUT_MS = 10_000
const FIELDS = [
  'id',
  'title',
  'description',
  'category',
  'brand',
  'price',
  'rating',
  'stock',
  'minimumOrderQuantity',
  'shippingInformation',
  'sku',
  'thumbnail',
  'images',
]

const toText = (value) => (typeof value === 'string' ? value.trim() : '')

function toNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : 0
}

// Only images served by DummyJSON over HTTPS are shown.
function toImageUrl(value) {
  if (!URL.canParse(value)) return ''
  const url = new URL(value)
  const isDummyJson = url.hostname === 'dummyjson.com' || url.hostname.endsWith('.dummyjson.com')
  return url.protocol === 'https:' && isDummyJson ? url.href : ''
}

function toCategoryName(slug) {
  const words = toText(slug).replaceAll('-', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

// Returns a product with known fields and types, or null when it can't be shown.
export function cleanProduct(raw) {
  const id = raw?.id
  const name = toText(raw?.title)
  if (!Number.isInteger(id) || name === '') return null

  const thumbnail = toImageUrl(raw.thumbnail)
  const [firstImage] = Array.isArray(raw.images) ? raw.images : []

  return {
    id,
    name,
    description: toText(raw.description),
    category: toCategoryName(raw.category) || 'Other',
    brand: toText(raw.brand),
    price: toNumber(raw.price),
    rating: Math.min(5, toNumber(raw.rating)),
    stock: Math.floor(toNumber(raw.stock)),
    minimumOrder: Math.max(1, Math.floor(toNumber(raw.minimumOrderQuantity))),
    delivery: toText(raw.shippingInformation),
    sku: toText(raw.sku),
    thumbnail,
    image: toImageUrl(firstImage) || thumbnail,
  }
}

// Finds supplier products. An empty search returns the whole catalogue.
export async function fetchProducts(searchText, signal) {
  const url = new URL(searchText ? `${API_URL}/search` : API_URL)
  if (searchText) url.searchParams.set('q', searchText)
  url.searchParams.set('limit', '200')
  url.searchParams.set('select', FIELDS.join(','))

  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  })

  if (!response.ok) {
    throw new Error(`The supplier catalogue answered with status ${response.status}`)
  }

  const data = await response.json()
  if (!Array.isArray(data?.products)) {
    throw new Error('The supplier catalogue sent an unexpected answer')
  }

  return data.products.map(cleanProduct).filter((product) => product !== null)
}
