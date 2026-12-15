import { computed, ref, watch } from 'vue'
import { findOffer, offerKinds } from '@/data/offers'
import { clampQuantity, loadCart, saveCart } from '@/services/cartStorage'

// Created once, outside the function, so the header and the Plans page share one cart.
const items = ref(loadCart())
const isSaved = ref(true)

// Every change to the cart is written to localStorage.
watch(
  items,
  (newItems) => {
    isSaved.value = saveCart(newItems)
  },
  { deep: true },
)

const lines = computed(() =>
  items.value.map(({ id, quantity }) => {
    const offer = findOffer(id)
    const kind = offerKinds[offer.kind]
    return {
      id,
      name: offer.name,
      price: offer.price,
      priceNote: kind.priceNote,
      quantity,
      maxQuantity: kind.maxQuantity,
      unitLabel: quantity === 1 ? kind.unit : kind.units,
      subtotal: offer.price * quantity,
    }
  }),
)

const total = computed(() => lines.value.reduce((sum, line) => sum + line.subtotal, 0))
const itemCount = computed(() => lines.value.length)

export function useCart() {
  const quantityOf = (id) => items.value.find((item) => item.id === id)?.quantity ?? 0

  function setQuantity(id, quantity) {
    const item = items.value.find((candidate) => candidate.id === id)
    if (item) item.quantity = clampQuantity(findOffer(id), quantity)
  }

  function addToCart(id) {
    if (quantityOf(id) > 0) {
      setQuantity(id, quantityOf(id) + 1)
      return
    }

    // A store needs only one plan, so a new plan takes the place of the old one.
    if (findOffer(id).kind === 'plan') {
      items.value = items.value.filter((item) => findOffer(item.id).kind !== 'plan')
    }
    items.value.push({ id, quantity: 1 })
  }

  function removeFromCart(id) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  function clearCart() {
    items.value = []
  }

  return {
    lines,
    total,
    itemCount,
    isSaved,
    quantityOf,
    addToCart,
    setQuantity,
    removeFromCart,
    clearCart,
  }
}
