<script setup>
import { computed } from 'vue'
import { formatDollars, formatNumber } from '@/utils/format'
import { sortByUrgency } from '@/utils/inventory'

const props = defineProps({
  products: { type: Array, required: true },
  totals: { type: Object, required: true },
})

const emit = defineEmits(['select'])

const sortedProducts = computed(() => sortByUrgency(props.products))

const daysLeft = (product) => (product.inStock === 0 ? 'Out' : formatNumber(product.daysLeft))
</script>

<template>
  <table class="reorder-table">
    <thead>
      <tr>
        <th scope="col">
          Product
        </th>
        <th scope="col">
          In stock
        </th>
        <th scope="col">
          Sells a day
        </th>
        <th scope="col">
          Days left
        </th>
        <th scope="col">
          Reorder at
        </th>
        <th scope="col">
          Order now
        </th>
        <th scope="col">
          Stuck cash
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="product in sortedProducts"
        :key="product.id"
      >
        <th scope="row">
          <button
            type="button"
            class="reorder-table__product"
            @click="emit('select', product.id)"
          >
            <img
              :src="product.image"
              alt=""
              width="40"
              height="40"
            >
            {{ product.name }}
          </button>
        </th>
        <td data-label="In stock">
          {{ formatNumber(product.inStock) }}
        </td>
        <td data-label="Sells a day">
          {{ product.salesRate.toFixed(1) }}
        </td>
        <td data-label="Days left">
          {{ daysLeft(product) }}
        </td>
        <td data-label="Reorder at">
          {{ product.reorderPoint }}
        </td>
        <td
          data-label="Order now"
          :class="{ 'reorder-table__order': product.orderUnits > 0 }"
        >
          {{ product.orderUnits > 0 ? product.orderUnits : 'None' }}
        </td>
        <td
          data-label="Stuck cash"
          :class="{ 'reorder-table__stuck': product.stuckCash > 0 }"
        >
          {{ formatDollars(product.stuckCash) }}
        </td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <th scope="row">
          Total
        </th>
        <td data-label="In stock">
          {{ formatNumber(totals.inStock) }}
        </td>
        <td />
        <td />
        <td />
        <td data-label="Order now">
          {{ totals.orderUnits }}
        </td>
        <td data-label="Stuck cash">
          {{ formatDollars(totals.stuckCash) }}
        </td>
      </tr>
    </tfoot>
  </table>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;

.reorder-table {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;

  th {
    font-weight: 600;
    text-align: start;
  }

  &__product {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 2.75rem;
    padding: 0;
    border: 0;
    font: inherit;
    font-weight: 600;
    text-align: start;
    color: var(--ink);
    background: none;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }

  td.reorder-table__order {
    font-weight: 600;
    color: var(--blue);
  }

  td.reorder-table__stuck {
    font-weight: 600;
    color: var(--stuck-text);
  }

  // Small screens: each row becomes a block of label and value pairs.
  @media (width < 64rem) {
    &,
    tbody,
    tfoot,
    tr,
    th,
    td {
      display: block;
    }

    thead {
      display: none;
    }

    tr {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-1) var(--space-6);
      padding-block: var(--space-4);
      border-top: 1px solid var(--line);
    }

    th {
      grid-column: 1 / -1;
    }

    td {
      display: flex;
      justify-content: space-between;
      gap: var(--space-2);

      &::before {
        content: attr(data-label);
        font-weight: 400;
        color: var(--steel);
      }

      &:empty {
        display: none;
      }
    }
  }

  @include from('desktop') {
    th,
    td {
      padding: var(--space-2) var(--space-3);
      border-bottom: 1px solid var(--line);
    }

    th:first-child {
      padding-inline-start: 0;
    }

    td,
    th:not(:first-child) {
      text-align: end;
    }

    thead th {
      border-bottom: 2px solid var(--ink);
      font-size: 1rem;
      color: var(--steel);
    }

    tfoot td {
      font-weight: 600;
    }
  }
}
</style>
