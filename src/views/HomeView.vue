<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import BarList from '@/components/BarList.vue'
import StockShelf from '@/components/StockShelf.vue'
import { useSampleStore } from '@/composables/useSampleStore'
import { company } from '@/data/company'
import { formatDollars, formatNumber, formatRate } from '@/utils/format'

const connections = [
  { name: 'WooCommerce plugin', status: 'Planned first' },
  { name: 'Shopify app', status: 'Planned next' },
  { name: 'Spreadsheet import', status: 'Planned' },
]

const { summaries, totals } = useSampleStore()

const stuckProducts = computed(() =>
  summaries.value
    .filter((product) => product.stuckCash > 0)
    .sort((a, b) => b.stuckCash - a.stuckCash),
)

const stuckShare = computed(() =>
  Math.round((totals.value.stuckCash / totals.value.stockValue) * 100),
)

const bestSellers = computed(() =>
  [...summaries.value]
    .sort((a, b) => b.salesRate - a.salesRate)
    .slice(0, 4)
    .map((product) => ({
      id: product.id,
      name: product.name,
      amount: product.salesRate,
      label: formatRate(product.salesRate),
    })),
)

const stuckList = computed(() =>
  stuckProducts.value.map((product) => ({
    id: product.id,
    name: product.name,
    amount: product.stuckCash,
    label: formatDollars(product.stuckCash),
  })),
)

const coffee = computed(() =>
  summaries.value.find((product) => product.id === 'dark-roast-coffee'),
)
</script>

<template>
  <div class="home">
    <section class="hero">
      <h1 class="hero__title">
        Know what to stock, when to reorder, and where your money is getting stuck.
      </h1>
      <div class="hero__action">
        <p>
          StockPilot turns a small online store's sales and stock into three clear answers.
          No spreadsheet needed.
        </p>
        <div class="hero__buttons">
          <RouterLink
            class="button"
            to="/inventory"
          >
            Try the analytics
          </RouterLink>
          <RouterLink
            class="button button--outline"
            to="/plans"
          >
            See plans
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="sample">
      <div class="sample__heading">
        <h2>
          {{ stuckShare }}% of this store's stock money is stuck in
          {{ stuckProducts.length }} products.
        </h2>
        <p>This is a sample pantry store. Each box is 20 units. Pick a product to see its chart.</p>
      </div>
      <StockShelf :products="summaries" />
    </section>

    <section class="answers">
      <h2 class="answers__title">
        Three questions, answered for every product
      </h2>

      <article class="answer">
        <h3 class="answer__question">
          What should I keep in stock?
        </h3>
        <p class="answer__text">
          The sales rate counts only the days a product was in stock, so a best seller that
          ran out still ranks as one.
        </p>
        <BarList
          class="answer__proof"
          :items="bestSellers"
        />
      </article>

      <article class="answer">
        <h3 class="answer__question">
          When should I reorder?
        </h3>
        <p class="answer__text">
          StockPilot compares what's left with how long your supplier takes, and tells you
          before it's too late.
        </p>
        <div class="answer__proof answer__example">
          <img
            :src="coffee.image"
            alt="Bag of dark roast coffee"
            width="120"
            height="120"
          >
          <p>
            <strong>{{ coffee.name }}</strong> sells {{ formatRate(coffee.salesRate) }} and takes
            {{ coffee.leadTimeDays }} days to arrive. There are {{ formatNumber(coffee.inStock) }}
            left and the reorder point is {{ coffee.reorderPoint }}, so order
            {{ coffee.orderUnits }} now.
          </p>
        </div>
      </article>

      <article class="answer">
        <h3 class="answer__question">
          Where is my money stuck?
        </h3>
        <p class="answer__text">
          Stock you won't sell in 90 days is money you can't spend on the products that do sell.
        </p>
        <BarList
          class="answer__proof"
          :items="stuckList"
          is-stuck
        />
      </article>
    </section>

    <section class="audience">
      <img
        class="audience__image"
        src="/images/stockroom.svg"
        alt="Three stockroom shelves holding coffee, tea, oil, jars, sacks and tins"
        width="720"
        height="480"
      >
      <div class="audience__text">
        <h2>Made for small stores that plan in a spreadsheet</h2>
        <p>
          For independent merchants with roughly 100 to 2,000 products, in one store or several.
          You keep running your store as you do now. StockPilot reads the numbers and never
          changes your stock.
        </p>
        <h3>Connections</h3>
        <dl class="details">
          <div
            v-for="connection in connections"
            :key="connection.name"
            class="details__row"
          >
            <dt>{{ connection.name }}</dt>
            <dd>{{ connection.status }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="plans-band">
      <h2>Plans start at $29 a month</h2>
      <RouterLink
        class="button button--outline"
        to="/plans"
      >
        See plans and services
      </RouterLink>
    </section>

    <section
      id="contact"
      class="contact"
    >
      <div class="contact__intro">
        <h2>Contact {{ company.name }}</h2>
        <p>Ask about the plans, or tell us how you decide what to reorder today.</p>
      </div>
      <dl class="details contact__details">
        <div class="details__row">
          <dt>Email</dt>
          <dd><a :href="`mailto:${company.email}`">{{ company.email }}</a></dd>
        </div>
        <div class="details__row">
          <dt>Phone</dt>
          <dd><a :href="`tel:+1-${company.phone}`">{{ company.phone }}</a></dd>
        </div>
        <div class="details__row">
          <dt>Location</dt>
          <dd>{{ company.location }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;
@use '@/styles/layout' as *;

.hero {
  @include page-grid;
  align-items: end;
  padding-block: var(--space-10);

  @include from('desktop') {
    padding-block: var(--space-18) 4rem;
  }

  &__title {
    @include span(8);
    font-size: clamp(2.625rem, 1.6rem + 4.2vw, 4.625rem);
    line-height: 1.02;
  }

  &__action {
    @include span(4);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  &__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);

    .button {
      flex: 1 1 12rem;
    }
  }
}

.sample {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding-block: var(--space-12);
  background: var(--floor);

  &__heading {
    @include page-padding;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);

    h2 {
      max-width: 40rem;
    }
  }
}

.answers {
  padding-block: var(--space-14) var(--space-6);

  &__title {
    @include page-padding;
    padding-block-end: var(--space-8);
  }
}

.answer {
  @include page-grid;
  align-items: start;
  padding-block: var(--space-8);
  border-top: 1px solid var(--line);

  &__question {
    @include span(4);
    font-size: 2rem;
  }

  &__text {
    @include span(3);
    color: var(--steel);
  }

  &__proof {
    @include span(5);
  }

  &__example {
    display: flex;
    align-items: center;
    gap: var(--space-5);

    img {
      flex: none;
      width: 6rem;
      height: 6rem;
    }
  }
}

.audience {
  @include page-grid;
  align-items: center;
  padding-block: var(--space-8) var(--space-18);

  &__image {
    @include span(6);
    width: 100%;
    height: auto;
    border-radius: var(--radius);
  }

  &__text {
    @include span(5, 8);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);

    h3 {
      margin-block-start: var(--space-4);
    }
  }
}

.details {
  margin: 0;

  &__row {
    display: flex;
    justify-content: space-between;
    gap: var(--space-4);
    padding-block: var(--space-3);
    border-top: 1px solid var(--line);
  }

  dt {
    font-weight: 600;
  }

  dd {
    margin: 0;
    text-align: end;
  }
}

.plans-band {
  @include page-padding;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  padding-block: var(--space-12);
  color: var(--paper);
  background: var(--blue);
}

.contact {
  @include page-grid;
  padding-block: var(--space-18);

  &__intro {
    @include span(5);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__details {
    @include span(5, 8);
  }
}
</style>
