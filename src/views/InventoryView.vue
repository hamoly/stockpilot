<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ReorderTable from '@/components/ReorderTable.vue'
import StockChart from '@/components/StockChart.vue'
import { useSampleStore } from '@/composables/useSampleStore'
import { buildSeries, dateFromDaysAgo, metrics, ranges } from '@/utils/chartSeries'
import { formatDate, formatDollars, formatNumber, formatRate } from '@/utils/format'

const ALL_PRODUCTS = 'all'

const route = useRoute()
const { products, summaries, totals } = useSampleStore()

const chartSection = ref(null)
const selectedId = ref('dark-roast-coffee')
const metricId = ref('stock')
const days = ref(90)

// A link such as /inventory?product=olive-oil opens that product.
watch(
  () => route.query.product,
  (id) => {
    if (products.value.some((product) => product.id === id)) selectedId.value = id
  },
  { immediate: true },
)

const metric = computed(() => metrics.find((item) => item.id === metricId.value))

// The chosen product's figures, or null when every product is shown together.
const summary = computed(
  () => summaries.value.find((product) => product.id === selectedId.value) ?? null,
)

const chartProducts = computed(() =>
  selectedId.value === ALL_PRODUCTS
    ? products.value
    : products.value.filter((product) => product.id === selectedId.value),
)

const points = computed(() => buildSeries(chartProducts.value, metricId.value, days.value))

const title = computed(() => {
  const name = summary.value?.name ?? 'All products'
  return `${name}, ${metric.value.label.toLowerCase()}`
})

const isProductStock = computed(() => summary.value !== null && metricId.value === 'stock')

// Only forecast a run-out date that falls within a useful distance of today.
const forecast = computed(() => {
  if (!isProductStock.value || summary.value.inStock === 0) return null
  const { inStock, daysLeft } = summary.value
  return Number.isFinite(daysLeft) ? { inStock, daysLeft } : null
})

const futureDays = computed(() => {
  if (!forecast.value) return 0
  return Math.min(Math.ceil(forecast.value.daysLeft * 1.2), Math.round(days.value / 3))
})

const runsOut = computed(() => {
  if (summary.value.inStock === 0) return 'Out now'
  return formatDate(dateFromDaysAgo(-summary.value.daysLeft))
})

const advice = computed(() => {
  if (!summary.value) {
    const count = summaries.value.filter((product) => product.orderUnits > 0).length
    return {
      title: `${count} products to order`,
      text: 'They are at the top of the table below.',
    }
  }

  const { orderUnits, stuckCash, inStock, daysLeft, reorderPoint } = summary.value
  if (orderUnits > 0) {
    return {
      title: `Order ${orderUnits} now`,
      text: `Stock is below the reorder point of ${reorderPoint}.`,
    }
  }
  if (stuckCash > 0) {
    return {
      title: `${formatDollars(stuckCash)} is stuck`,
      text: `${formatNumber(inStock)} units is ${formatNumber(daysLeft)} days of sales. Don't reorder yet.`,
    }
  }
  return {
    title: 'No order needed',
    text: `Order again when stock reaches ${reorderPoint}.`,
  }
})

const formatTick = computed(() => {
  if (metricId.value === 'value') return formatDollars
  if (metricId.value === 'turnover') return (value) => value.toFixed(1)
  return formatNumber
})

const formatReading = computed(() => {
  const readings = {
    stock: (value) => `${formatNumber(value)} in stock`,
    sold: (value) => `${formatNumber(value)} sold`,
    value: (value) => `${formatDollars(value)} of stock`,
    turnover: (value) => `${value.toFixed(1)} times a year`,
  }
  return readings[metricId.value]
})

function showProduct(id) {
  selectedId.value = id
  chartSection.value.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div class="inventory">
    <section class="inventory__intro">
      <div class="inventory__heading">
        <h1>Inventory analytics</h1>
        <p>See how fast a product sells, when it will run out and how many to order.</p>
      </div>
      <p class="inventory__sample">
        Sample store. Not real merchant data.
      </p>
    </section>

    <form
      class="controls"
      aria-label="Chart controls"
      @submit.prevent
    >
      <div class="field controls__product">
        <label
          class="field__label"
          for="product"
        >Product</label>
        <select
          id="product"
          v-model="selectedId"
          class="field__input"
        >
          <option :value="ALL_PRODUCTS">
            All products
          </option>
          <option
            v-for="product in products"
            :key="product.id"
            :value="product.id"
          >
            {{ product.name }}
          </option>
        </select>
      </div>

      <fieldset class="controls__metric">
        <legend class="field__label">
          Show
        </legend>
        <div class="segments">
          <label
            v-for="item in metrics"
            :key="item.id"
            class="segments__option"
          >
            <input
              v-model="metricId"
              class="visually-hidden"
              type="radio"
              name="metric"
              :value="item.id"
            >
            <span class="segments__label">{{ item.label }}</span>
          </label>
        </div>
      </fieldset>

      <div class="field controls__range">
        <label
          class="field__label"
          for="range"
        >Date range</label>
        <select
          id="range"
          v-model.number="days"
          class="field__input"
        >
          <option
            v-for="range in ranges"
            :key="range.days"
            :value="range.days"
          >
            {{ range.label }}
          </option>
        </select>
      </div>
    </form>

    <section
      ref="chartSection"
      class="analysis"
    >
      <div class="analysis__chart">
        <h2 class="analysis__title">
          {{ title }}
        </h2>
        <StockChart
          :points="points"
          :kind="metric.kind"
          :label="title"
          :format-tick="formatTick"
          :format-reading="formatReading"
          :show-stockouts="isProductStock"
          :reorder-point="isProductStock ? summary.reorderPoint : 0"
          :forecast="forecast"
          :future-days="futureDays"
        />
        <p
          v-if="isProductStock"
          class="analysis__key"
        >
          Shaded days had nothing in stock. The dotted line is the forecast.
        </p>
      </div>

      <div class="analysis__facts">
        <img
          v-if="summary"
          class="analysis__image"
          :src="summary.image"
          :alt="summary.name"
          width="120"
          height="120"
        >
        <dl
          v-if="summary"
          class="facts"
        >
          <div>
            <dt>In stock</dt>
            <dd>{{ formatNumber(summary.inStock) }} units</dd>
          </div>
          <div>
            <dt>Sells</dt>
            <dd>{{ formatRate(summary.salesRate) }}</dd>
          </div>
          <div>
            <dt>Supplier takes</dt>
            <dd>{{ summary.leadTimeDays }} days</dd>
          </div>
          <div>
            <dt>Runs out</dt>
            <dd>{{ runsOut }}</dd>
          </div>
        </dl>
        <dl
          v-else
          class="facts"
        >
          <div>
            <dt>In stock</dt>
            <dd>{{ formatNumber(totals.inStock) }} units</dd>
          </div>
          <div>
            <dt>Worth, at cost</dt>
            <dd>{{ formatDollars(totals.stockValue) }}</dd>
          </div>
          <div>
            <dt>Stuck</dt>
            <dd>{{ formatDollars(totals.stuckCash) }}</dd>
          </div>
        </dl>

        <div class="advice">
          <p class="advice__title">
            {{ advice.title }}
          </p>
          <p>{{ advice.text }}</p>
        </div>
      </div>
    </section>

    <section class="next-steps">
      <h2>What to do next, product by product</h2>
      <p class="next-steps__text">
        Orders come first, then stuck cash. "Stuck" means more stock than will sell in 90 days,
        at cost. Choose a product to see its chart.
      </p>
      <ReorderTable
        :products="summaries"
        :totals="totals"
        @select="showProduct"
      />
    </section>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;
@use '@/styles/layout' as *;

.inventory {
  &__intro {
    @include page-grid;
    align-items: end;
    padding-block: var(--space-8);

    @include from('desktop') {
      padding-block: var(--space-14) var(--space-10);
    }
  }

  &__heading {
    @include span(8);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__sample {
    @include span(4);
    justify-self: start;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius);
    font-size: 1rem;
    font-weight: 500;
    background: var(--tint);

    @include from('desktop') {
      justify-self: end;
    }
  }
}

.controls {
  @include page-grid;
  padding-block: var(--space-6);
  background: var(--floor);

  &__product,
  &__range {
    @include span(3);
  }

  &__metric {
    @include span(6);
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;

    legend {
      padding: 0 0 0.375rem;
    }
  }
}

// Radio buttons that look like one joined control.
.segments {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--steel);
  border-radius: var(--radius);
  background: var(--line);

  @include from('tablet') {
    grid-template-columns: repeat(4, 1fr);
  }

  &__option {
    position: relative;
    cursor: pointer;
  }

  &__label {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: calc(3.25rem - 2px);
    padding-inline: var(--space-2);
    text-align: center;
    background: var(--paper);

    &:hover {
      background: var(--tint);
    }
  }

  input:checked + &__label {
    font-weight: 600;
    color: var(--paper);
    background: var(--blue);
  }

  input:focus-visible + &__label {
    outline: 3px solid var(--ink);
    outline-offset: -5px;
  }
}

.analysis {
  @include page-grid;
  padding-block: var(--space-10);

  &__chart {
    @include span(9);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    min-width: 0;
  }

  &__title {
    font-size: 1.875rem;
  }

  &__key {
    color: var(--steel);
  }

  &__facts {
    @include span(3);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  &__image {
    width: 6rem;
    height: 6rem;
  }
}

.facts {
  margin: 0;

  div {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
    padding-block: var(--space-3);
    border-top: 1px solid var(--line);
  }

  dt {
    color: var(--steel);
  }

  dd {
    margin: 0;
    font-weight: 600;
  }
}

.advice {
  padding: var(--space-5);
  border-radius: var(--radius);
  font-size: 1rem;
  color: var(--paper);
  background: var(--blue);

  &__title {
    font-family: var(--font-heading);
    font-size: 1.75rem;
    font-weight: 700;
    line-height: 1.15;
  }
}

.next-steps {
  @include page-padding;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-block: var(--space-4) var(--space-18);

  &__text {
    max-width: 44rem;
    color: var(--steel);
  }
}
</style>
