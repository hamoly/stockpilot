<script setup>
import QuantityInput from '@/components/QuantityInput.vue'
import { useCart } from '@/composables/useCart'
import { formatDollars } from '@/utils/format'

const { lines, total, isSaved, setQuantity, removeFromCart, clearCart } = useCart()
</script>

<template>
  <section
    class="cart"
    aria-labelledby="cart-title"
  >
    <h2
      id="cart-title"
      class="cart__title"
    >
      Your cart
    </h2>

    <p v-if="lines.length === 0">
      Your cart is empty. Add a plan or a service and it will show up here with a running total.
    </p>

    <template v-else>
      <ul class="cart__lines">
        <li
          v-for="line in lines"
          :key="line.id"
          class="cart__line"
        >
          <div class="cart__row">
            <span>
              <strong class="cart__name">{{ line.name }}</strong>
              <span class="cart__price">{{ formatDollars(line.price) }} {{ line.priceNote }}</span>
            </span>
            <strong class="cart__subtotal">{{ formatDollars(line.subtotal) }}</strong>
          </div>
          <div class="cart__row">
            <span class="cart__quantity">
              <QuantityInput
                :quantity="line.quantity"
                :max="line.maxQuantity"
                :item-name="line.name"
                @change="setQuantity(line.id, $event)"
              />
              {{ line.unitLabel }}
            </span>
            <button
              type="button"
              class="cart__remove"
              :aria-label="`Remove ${line.name}`"
              @click="removeFromCart(line.id)"
            >
              Remove
            </button>
          </div>
        </li>
      </ul>

      <p
        class="cart__total"
        aria-live="polite"
      >
        Total <strong>{{ formatDollars(total) }}</strong>
      </p>

      <button
        type="button"
        class="button button--outline"
        @click="clearCart"
      >
        Clear cart
      </button>
    </template>

    <p class="cart__note">
      Checkout isn't open yet, so no payment is taken.
      <template v-if="isSaved">
        Your cart stays saved in this browser.
      </template>
      <template v-else>
        This browser is blocking storage, so the cart will be lost when you leave.
      </template>
    </p>
  </section>
</template>

<style scoped lang="scss">
.cart {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  border-radius: var(--radius);
  background: var(--floor);

  &__title {
    font-size: 1.875rem;
  }

  &__lines {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__line {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-block: var(--space-4);
    border-top: 1px solid var(--line);
  }

  &__row {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__name {
    display: block;
    font-weight: 600;
  }

  &__price {
    font-size: 1rem;
    color: var(--steel);
  }

  &__subtotal {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  &__quantity {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    font-size: 1rem;
    color: var(--steel);
  }

  &__remove {
    min-height: 2.75rem;
    padding: 0;
    border: 0;
    font: inherit;
    font-size: 1rem;
    font-weight: 600;
    text-decoration: underline;
    color: var(--blue);
    background: none;
    cursor: pointer;
  }

  &__total {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding-block-start: var(--space-4);
    border-top: 2px solid var(--ink);
    font-weight: 600;

    strong {
      font-family: var(--font-heading);
      font-size: 2.125rem;
      line-height: 1.1;
    }
  }

  &__note {
    font-size: 1rem;
  }
}
</style>
