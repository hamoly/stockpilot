<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { formatDaysLeft, formatDollars } from '@/utils/format'

const UNITS_PER_BOX = 20

const props = defineProps({
  products: { type: Array, required: true },
})

const shelf = computed(() =>
  props.products.map((product) => {
    const boxCount = Math.ceil(product.inStock / UNITS_PER_BOX)
    const stuckCount = Math.round(product.stuckUnits / UNITS_PER_BOX)

    return {
      ...product,
      // The lowest boxes sell first, so the stuck ones sit on top.
      boxes: Array.from({ length: boxCount }, (_, index) => ({
        id: index,
        isStuck: index >= boxCount - stuckCount,
      })),
    }
  }),
)
</script>

<template>
  <div class="shelf">
    <ul class="shelf__legend">
      <li><span class="shelf__key" /> Sells within 90 days</li>
      <li><span class="shelf__key shelf__key--stuck" /> Stuck for longer</li>
      <li><span class="shelf__key shelf__key--empty" /> Out of stock</li>
    </ul>

    <ul class="shelf__products">
      <li
        v-for="product in shelf"
        :key="product.id"
        class="shelf__product"
      >
        <div class="shelf__label">
          <img
            class="shelf__image"
            :src="product.image"
            alt=""
            width="120"
            height="120"
          >
          <RouterLink
            class="shelf__name"
            :to="{ path: '/inventory', query: { product: product.id } }"
          >
            {{ product.name }}
          </RouterLink>
          <span
            v-if="product.stuckCash > 0"
            class="shelf__note shelf__note--stuck"
          >{{ formatDollars(product.stuckCash) }} stuck</span>
          <span
            v-else
            class="shelf__note"
          >{{ formatDaysLeft(product) }}</span>
        </div>

        <div
          class="shelf__boxes"
          aria-hidden="true"
        >
          <span
            v-for="box in product.boxes"
            :key="box.id"
            class="shelf__box"
            :class="{ 'shelf__box--stuck': box.isStuck }"
          />
          <span
            v-if="product.boxes.length === 0"
            class="shelf__box shelf__box--empty"
          />
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;
@use '@/styles/layout' as *;

.shelf {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  ul.shelf__legend {
    @include page-padding;
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-6);
    font-size: 1rem;

    li {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
  }

  &__key {
    width: 1.375rem;
    height: 0.875rem;
    border-radius: 2px;
    background: var(--blue);

    &--stuck {
      background: var(--stuck);
    }

    &--empty {
      border: 2px dashed var(--steel);
      background: none;
    }
  }

  // Desktop: one product in each of the twelve columns, standing on a shared shelf.
  // The two rows (boxes, labels) are shared through subgrid so every column lines up.
  ul.shelf__products {
    @include page-grid;

    @include from('desktop') {
      grid-template-rows: auto auto;
      row-gap: 0;
    }
  }

  &__product {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;

    @include from('desktop') {
      display: grid;
      grid-row: span 2;
      grid-template-rows: subgrid;
      gap: 0;
    }
  }

  &__label {
    display: grid;
    grid-template-columns: 2.5rem 1fr auto;
    align-items: center;
    gap: var(--space-3);
    font-size: 1rem;
    line-height: 1.2;

    @include from('desktop') {
      position: relative;
      display: flex;
      grid-row: 2;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-1);
      padding-block-start: var(--space-6);

      // The shelf: each piece reaches across the gap to meet its neighbour.
      &::before {
        content: '';
        position: absolute;
        inset-block-start: 0;
        inset-inline: -0.75rem;
        height: 0.75rem;
        background: var(--ink);
      }
    }
  }

  &__image {
    width: 2.5rem;
    height: 2.5rem;

    @include from('desktop') {
      width: 4rem;
      height: 4rem;
    }
  }

  &__name {
    font-weight: 600;
    text-decoration: none;
    color: var(--ink);

    &:hover {
      text-decoration: underline;
    }
  }

  &__note {
    color: var(--steel);

    &--stuck {
      font-weight: 600;
      color: var(--stuck-text);
    }
  }

  &__boxes {
    display: flex;
    gap: 3px;

    @include from('desktop') {
      grid-row: 1;
      flex-direction: column-reverse;
      align-self: end;
      min-height: 20rem;
    }
  }

  &__box {
    width: calc((100% - 30px) / 11);
    height: 1rem;
    border-radius: 3px;
    background: var(--blue);

    &--stuck {
      background: var(--stuck);
    }

    &--empty {
      border: 2px dashed var(--steel);
      background: none;
    }

    @include from('desktop') {
      width: 100%;
      height: 1.5rem;
    }
  }
}
</style>
