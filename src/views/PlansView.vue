<script setup>
import { computed } from 'vue'
import CartPanel from '@/components/CartPanel.vue'
import OfferItem from '@/components/OfferItem.vue'
import { useCart } from '@/composables/useCart'
import { offerKinds, offers } from '@/data/offers'

const { quantityOf, addToCart } = useCart()

const groups = computed(() =>
  Object.entries(offerKinds).map(([kind, { title }]) => ({
    kind,
    title,
    offers: offers.filter((offer) => offer.kind === kind),
  })),
)
</script>

<template>
  <div class="plans">
    <section class="plans__intro">
      <h1>Plans and services</h1>
      <p>
        Choose a plan, then add any one-time help you need. Prices are in US dollars.
      </p>
    </section>

    <div class="plans__shop">
      <div class="plans__catalogue">
        <section
          v-for="group in groups"
          :key="group.kind"
        >
          <h2 class="plans__title">
            {{ group.title }}
          </h2>
          <ul class="plans__offers">
            <OfferItem
              v-for="offer in group.offers"
              :key="offer.id"
              :offer="offer"
              :quantity="quantityOf(offer.id)"
              @add="addToCart"
            />
          </ul>
        </section>
      </div>

      <aside
        id="cart"
        class="plans__cart"
        aria-label="Cart"
      >
        <CartPanel />
      </aside>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;
@use '@/styles/layout' as *;

.plans {
  &__intro {
    @include page-padding;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-block: var(--space-8);

    @include from('desktop') {
      padding-block: var(--space-14) var(--space-10);
    }
  }

  &__shop {
    @include page-grid;
    align-items: start;
    padding-block-end: var(--space-18);
  }

  &__catalogue {
    @include span(8);
    display: flex;
    flex-direction: column;
    gap: var(--space-10);
  }

  &__title {
    margin-block-end: var(--space-4);
    font-size: 2.125rem;
  }

  &__offers {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__cart {
    @include span(4);

    @include from('desktop') {
      position: sticky;
      inset-block-start: var(--space-5);
    }
  }
}
</style>
