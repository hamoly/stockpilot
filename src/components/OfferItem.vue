<script setup>
import { computed } from 'vue'
import { offerKinds } from '@/data/offers'
import { formatDollars } from '@/utils/format'

const props = defineProps({
  offer: { type: Object, required: true },
  quantity: { type: Number, required: true },
})

const emit = defineEmits(['add'])

const kind = computed(() => offerKinds[props.offer.kind])
const isFull = computed(() => props.quantity >= kind.value.maxQuantity)

const buttonText = computed(() => {
  if (props.quantity === 0) return 'Add to cart'
  return props.offer.kind === 'plan' ? 'Add a month' : 'Add another'
})

const inCartText = computed(() => {
  const unit = props.quantity === 1 ? kind.value.unit : kind.value.units
  return props.quantity > 0 ? `${props.quantity} ${unit} in your cart` : ''
})
</script>

<template>
  <li class="offer">
    <img
      class="offer__image"
      :src="offer.image"
      :alt="offer.imageText"
      width="192"
      height="130"
    >
    <div class="offer__text">
      <h3>{{ offer.name }}</h3>
      <p>{{ offer.description }}</p>
    </div>
    <div class="offer__buy">
      <p class="offer__price">
        <strong>{{ formatDollars(offer.price) }}</strong>
        <span>{{ kind.priceNote }}</span>
      </p>
      <button
        type="button"
        class="button"
        :class="{ 'button--outline': quantity > 0 }"
        :disabled="isFull"
        :aria-label="`${buttonText}: ${offer.name}`"
        @click="emit('add', offer.id)"
      >
        {{ buttonText }}
      </button>
      <p
        v-if="inCartText"
        class="offer__count"
      >
        {{ inCartText }}
      </p>
    </div>
  </li>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;

.offer {
  display: grid;
  gap: var(--space-4);
  padding-block: var(--space-6);
  border-top: 1px solid var(--line);

  @include from('tablet') {
    grid-template-columns: 2fr 4fr 2fr;
    align-items: center;
    gap: var(--space-6);
  }

  &__image {
    width: 100%;
    height: 10rem;
    border-radius: var(--radius);
    object-fit: contain;
    background: var(--tint);

    @include from('tablet') {
      height: auto;
    }
  }

  &__text {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  &__buy {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);

    .button {
      padding-inline: var(--space-3);
    }
  }

  &__price {
    display: flex;
    align-items: baseline;
    gap: var(--space-2);
    font-size: 1rem;
    color: var(--steel);

    strong {
      font-family: var(--font-heading);
      font-size: 2rem;
      line-height: 1.1;
      color: var(--ink);
    }
  }

  &__count {
    font-size: 1rem;
    color: var(--steel);
  }
}
</style>
