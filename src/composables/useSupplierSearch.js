import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { exampleProducts } from '@/data/exampleProducts'
import { fetchProducts } from '@/services/supplierCatalogue'

const PAGE_SIZE = 12

export const sortOptions = [
  { id: 'name', label: 'Name, A to Z', compare: (a, b) => a.name.localeCompare(b.name) },
  { id: 'price', label: 'Price, lowest first', compare: (a, b) => a.price - b.price },
  { id: 'stock', label: 'Stock, most first', compare: (a, b) => b.stock - a.stock },
  { id: 'rating', label: 'Rating, highest first', compare: (a, b) => b.rating - a.rating },
]

export function useSupplierSearch() {
  const status = ref('loading') // 'loading', 'ready', 'error' or 'examples'
  const products = ref([])
  const searchedFor = ref('')

  const category = ref('')
  const onlyInStock = ref(false)
  const sortId = ref('name')
  const visibleCount = ref(PAGE_SIZE)

  let request = null

  const categories = computed(() =>
    [...new Set(products.value.map((product) => product.category))].sort(),
  )

  const matches = computed(() => {
    const { compare } = sortOptions.find((option) => option.id === sortId.value)
    return products.value
      .filter((product) => category.value === '' || product.category === category.value)
      .filter((product) => !onlyInStock.value || product.stock >= product.minimumOrder)
      .sort(compare)
  })

  const visibleProducts = computed(() => matches.value.slice(0, visibleCount.value))

  function showResults(newProducts, newStatus) {
    products.value = newProducts
    status.value = newStatus
    visibleCount.value = PAGE_SIZE
    if (!categories.value.includes(category.value)) category.value = ''
  }

  async function search(text) {
    // A newer search replaces one that is still running.
    request?.abort()
    const thisRequest = new AbortController()
    request = thisRequest

    status.value = 'loading'
    searchedFor.value = text

    try {
      const found = await fetchProducts(text, thisRequest.signal)
      if (!thisRequest.signal.aborted) showResults(found, 'ready')
    } catch (error) {
      if (thisRequest.signal.aborted) return
      console.error(error)
      showResults([], 'error')
    }
  }

  function showExamples() {
    searchedFor.value = ''
    onlyInStock.value = false
    showResults(exampleProducts, 'examples')
  }

  function showMore() {
    visibleCount.value += PAGE_SIZE
  }

  // Changing a filter starts again from the first page of results.
  watch([category, onlyInStock, sortId], () => {
    visibleCount.value = PAGE_SIZE
  })

  onBeforeUnmount(() => request?.abort())

  return {
    status,
    searchedFor,
    category,
    categories,
    onlyInStock,
    sortId,
    matches,
    visibleProducts,
    search,
    showExamples,
    showMore,
  }
}
