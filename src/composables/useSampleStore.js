import { computed, shallowRef } from 'vue'
import { sampleProducts } from '@/data/sampleStore'
import { summarizeProduct, totalsFor } from '@/utils/inventory'

// A shallow ref, because the year of daily history inside never changes.
const products = shallowRef(sampleProducts)

// The sample store with every calculated figure, shared by all pages.
export function useSampleStore() {
  const summaries = computed(() => products.value.map(summarizeProduct))
  const totals = computed(() => totalsFor(summaries.value))

  return { products, summaries, totals }
}
