<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import SupplierProduct from '@/components/SupplierProduct.vue'
import { sortOptions, useSupplierSearch } from '@/composables/useSupplierSearch'
import { formatNumber, formatPrice } from '@/utils/format'

const {
  status,
  searchedFor,
  category,
  categories,
  onlyInStock,
  sortId,
  matches,
  visibleProducts,
  search,
  showExamples,
  showMore,
} = useSupplierSearch()

const searchText = ref('')
const selectedId = ref(null)
const details = ref(null)

const hasResults = computed(() => status.value === 'ready' || status.value === 'examples')

// The chosen product, or the first result until one is chosen.
const selectedProduct = computed(
  () =>
    matches.value.find((product) => product.id === selectedId.value) ??
    matches.value[0] ??
    null,
)

const resultsTitle = computed(() => {
  const count = matches.value.length
  const noun = count === 1 ? 'product' : 'products'
  if (status.value === 'examples') return `${count} saved ${count === 1 ? 'example' : 'examples'}`
  return searchedFor.value
    ? `${count} ${noun} for "${searchedFor.value}"`
    : `${count} ${noun} from suppliers`
})

function submitSearch() {
  selectedId.value = null
  search(searchText.value.trim())
}

function clearSearch() {
  searchText.value = ''
  category.value = ''
  onlyInStock.value = false
  submitSearch()
}

async function selectProduct(id) {
  selectedId.value = id
  await nextTick()
  details.value.focusHeading()
}

onMounted(() => search(''))
</script>

<template>
  <div class="suppliers">
    <section class="suppliers__intro">
      <h1>Supplier catalogue</h1>
      <p>
        Find a product to add to your store, then see how much money a first order would tie up.
      </p>
    </section>

    <div class="finder">
      <form
        class="finder__search"
        role="search"
        @submit.prevent="submitSearch"
      >
        <div class="field">
          <label
            class="field__label"
            for="search"
          >Search products</label>
          <input
            id="search"
            v-model="searchText"
            class="field__input"
            type="search"
            placeholder="For example, coffee"
          >
        </div>
        <button
          type="submit"
          class="button"
        >
          Search
        </button>
      </form>

      <div class="field finder__category">
        <label
          class="field__label"
          for="category"
        >Category</label>
        <select
          id="category"
          v-model="category"
          class="field__input"
        >
          <option value="">
            All categories
          </option>
          <option
            v-for="name in categories"
            :key="name"
            :value="name"
          >
            {{ name }}
          </option>
        </select>
      </div>

      <div class="field finder__sort">
        <label
          class="field__label"
          for="sort"
        >Sort by</label>
        <select
          id="sort"
          v-model="sortId"
          class="field__input"
        >
          <option
            v-for="option in sortOptions"
            :key="option.id"
            :value="option.id"
          >
            {{ option.label }}
          </option>
        </select>
      </div>

      <label class="finder__stock">
        <input
          v-model="onlyInStock"
          type="checkbox"
        >
        Only products the supplier can ship now
      </label>
    </div>

    <p
      class="visually-hidden"
      role="status"
    >
      {{ hasResults ? resultsTitle : '' }}
    </p>

    <section
      v-if="status === 'loading'"
      class="message"
      aria-busy="true"
    >
      <h2>Loading products…</h2>
      <div class="message__placeholders">
        <span
          v-for="number in 6"
          :key="number"
        />
      </div>
    </section>

    <section
      v-else-if="status === 'error'"
      class="message"
      role="alert"
    >
      <h2>The supplier catalogue isn't responding</h2>
      <p>
        Check your connection and try again. You can also look at six examples saved with this
        page.
      </p>
      <div class="message__actions">
        <button
          type="button"
          class="button"
          @click="submitSearch"
        >
          Try again
        </button>
        <button
          type="button"
          class="button button--outline"
          @click="showExamples"
        >
          Show examples
        </button>
      </div>
    </section>

    <section
      v-else-if="matches.length === 0"
      class="message"
    >
      <h2>No products found</h2>
      <p>Check the spelling, try a shorter word, or clear the search and filters.</p>
      <div class="message__actions">
        <button
          type="button"
          class="button button--outline"
          @click="clearSearch"
        >
          Clear search and filters
        </button>
      </div>
    </section>

    <div
      v-else
      class="results"
    >
      <section class="results__list">
        <h2 class="results__title">
          {{ resultsTitle }}
        </h2>
        <ul class="results__grid">
          <li
            v-for="product in visibleProducts"
            :key="product.id"
          >
            <button
              type="button"
              class="result"
              :aria-pressed="product.id === selectedProduct.id"
              @click="selectProduct(product.id)"
            >
              <img
                v-if="product.thumbnail"
                class="result__image"
                :src="product.thumbnail"
                alt=""
                loading="lazy"
                width="200"
                height="150"
              >
              <span
                v-else
                class="result__image result__image--missing"
              >No photo</span>
              <span class="result__name">{{ product.name }}</span>
              <span class="result__price">{{ formatPrice(product.price) }}</span>
              <span
                class="result__stock"
                :class="{ 'result__stock--low': product.stock < product.minimumOrder }"
              >
                {{
                  product.stock < product.minimumOrder
                    ? 'Too few to order'
                    : `${formatNumber(product.stock)} available`
                }}
              </span>
            </button>
          </li>
        </ul>
        <button
          v-if="visibleProducts.length < matches.length"
          type="button"
          class="button button--outline"
          @click="showMore"
        >
          Show more products
        </button>
      </section>

      <aside
        class="results__details"
        :class="{ 'results__details--unchosen': selectedId === null }"
        aria-label="Product details"
      >
        <SupplierProduct
          ref="details"
          :product="selectedProduct"
        />
      </aside>
    </div>

    <p class="suppliers__credit">
      Practice data from <a href="https://dummyjson.com/">DummyJSON</a>, a free public API. These
      are not real suppliers, prices or stock, and nothing here can be ordered.
    </p>
  </div>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;
@use '@/styles/layout' as *;

.suppliers {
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

  &__credit {
    @include page-padding;
    padding-block: var(--space-4) var(--space-14);
    font-size: 1rem;
    color: var(--steel);
  }
}

.finder {
  @include page-grid;
  align-items: end;
  padding-block: var(--space-6);
  background: var(--floor);

  &__search {
    @include span(6);
    display: flex;
    align-items: end;
    gap: var(--space-3);

    .field {
      flex: 1;
      min-width: 0;
    }
  }

  &__category,
  &__sort {
    @include span(3);
  }

  &__stock {
    @include span(12);
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 2.75rem;
    cursor: pointer;

    input {
      flex: none;
      width: 1.25rem;
      height: 1.25rem;
      margin: 0;
      accent-color: var(--blue);
    }
  }
}

.message {
  @include page-padding;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-height: 24rem;
  padding-block: var(--space-12);

  p {
    max-width: 38rem;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  &__placeholders {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
    gap: var(--space-5);

    span {
      height: 12rem;
      border-radius: var(--radius);
      background: var(--floor);
    }
  }
}

.results {
  @include page-grid;
  align-items: start;
  padding-block: var(--space-10);

  &__list {
    @include span(8);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-5);
  }

  &__title {
    font-size: 1.625rem;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
    gap: var(--space-5);
    width: 100%;
    margin: 0;
    padding: 0;
    list-style: none;

    @include from('desktop') {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  // On small screens the details appear above the list, once a product is chosen.
  &__details {
    @include span(4);
    order: -1;

    &--unchosen {
      display: none;
    }

    @include from('desktop') {
      position: sticky;
      inset-block-start: var(--space-5);
      display: block;
      order: 0;
    }
  }
}

.result {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
  height: 100%;
  padding: var(--space-3);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  font: inherit;
  text-align: start;
  color: var(--ink);
  background: var(--paper);
  cursor: pointer;

  &:hover {
    border-color: var(--blue);
  }

  &[aria-pressed='true'] {
    border-color: var(--blue);
    background: var(--tint);
  }

  &__image {
    width: 100%;
    height: 9rem;
    object-fit: contain;

    &--missing {
      display: grid;
      place-items: center;
      color: var(--steel);
      background: var(--floor);
    }
  }

  &__name {
    font-weight: 600;
    line-height: 1.25;
  }

  &__price {
    margin-block-start: auto;
    font-weight: 600;
  }

  &__stock {
    font-size: 1rem;
    color: var(--steel);

    &--low {
      color: var(--ink);
    }
  }
}
</style>
