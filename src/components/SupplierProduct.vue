<script setup>
import { computed, ref, watch } from 'vue'
import { formatPrice, formatUnits } from '@/utils/format'

const props = defineProps({
  product: { type: Object, required: true },
})

const heading = ref(null)
const units = ref(props.product.minimumOrder)

// A different product starts at its own minimum order.
watch(
  () => props.product.id,
  () => {
    units.value = props.product.minimumOrder
  },
)

const problem = computed(() => {
  const { minimumOrder, stock } = props.product
  if (stock < minimumOrder) return 'The supplier has too few to fill an order right now.'
  if (!Number.isInteger(units.value)) return 'Enter a whole number of units.'
  if (units.value < minimumOrder) return `The smallest order is ${formatUnits(minimumOrder)}.`
  if (units.value > stock) return `The supplier has ${formatUnits(stock)}.`
  return ''
})

const orderCost = computed(() => units.value * props.product.price)

defineExpose({
  focusHeading: () => heading.value.focus(),
})
</script>

<template>
  <article class="supplier-product">
    <h2
      ref="heading"
      class="supplier-product__name"
      tabindex="-1"
    >
      {{ product.name }}
    </h2>
    <img
      v-if="product.image"
      class="supplier-product__image"
      :src="product.image"
      :alt="product.name"
      width="360"
      height="220"
    >
    <p>{{ product.description }}</p>

    <dl class="supplier-product__facts">
      <div v-if="product.brand">
        <dt>Brand</dt>
        <dd>{{ product.brand }}</dd>
      </div>
      <div>
        <dt>Category</dt>
        <dd>{{ product.category }}</dd>
      </div>
      <div>
        <dt>Unit price</dt>
        <dd>{{ formatPrice(product.price) }}</dd>
      </div>
      <div>
        <dt>Supplier has</dt>
        <dd>{{ formatUnits(product.stock) }}</dd>
      </div>
      <div>
        <dt>Smallest order</dt>
        <dd>{{ formatUnits(product.minimumOrder) }}</dd>
      </div>
      <div v-if="product.delivery">
        <dt>Delivery</dt>
        <dd>{{ product.delivery }}</dd>
      </div>
      <div v-if="product.rating > 0">
        <dt>Rating</dt>
        <dd>{{ product.rating.toFixed(1) }} out of 5</dd>
      </div>
    </dl>

    <div class="supplier-product__order">
      <div class="field">
        <label
          class="field__label"
          for="units"
        >Units in your first order</label>
        <input
          id="units"
          v-model.number="units"
          class="field__input"
          type="number"
          :min="product.minimumOrder"
          :max="product.stock"
          :aria-invalid="problem !== ''"
          aria-describedby="order-result"
        >
      </div>
      <p
        id="order-result"
        class="supplier-product__result"
        aria-live="polite"
      >
        <template v-if="problem">
          {{ problem }}
        </template>
        <template v-else>
          That order would tie up <strong>{{ formatPrice(orderCost) }}</strong>.
        </template>
      </p>
    </div>
  </article>
</template>

<style scoped lang="scss">
.supplier-product {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  border-radius: var(--radius);
  overflow-wrap: anywhere;
  background: var(--floor);

  &__name {
    font-size: 1.875rem;

    &:focus {
      outline: none;
    }
  }

  &__image {
    width: 100%;
    height: 13.75rem;
    border-radius: 4px;
    object-fit: contain;
    background: var(--paper);
  }

  &__facts {
    margin: 0;

    div {
      display: flex;
      justify-content: space-between;
      gap: var(--space-4);
      padding-block: var(--space-2);
      border-top: 1px solid var(--line);
    }

    dt {
      color: var(--steel);
    }

    dd {
      margin: 0;
      font-weight: 600;
      text-align: end;
    }
  }

  &__order {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-block-start: var(--space-4);
    border-top: 2px solid var(--ink);
  }
}
</style>
