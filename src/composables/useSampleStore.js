import { computed, ref } from 'vue'
import { sampleProducts } from '@/data/sampleStore'
import { summarizeProduct, totalsFor } from '@/utils/inventory'

const products = ref(sampleProducts)

// The sample store with every calculated figure, shared by all pages.
export function useSampleStore() {
  const summaries = computed(() => products.value.map(summarizeProduct))
  const totals = computed(() => totalsFor(summaries.value))

  return { products, summaries, totals }
}
