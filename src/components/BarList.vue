<script setup>
import { computed } from 'vue'

const props = defineProps({
  // Each item: { id, name, amount, label }
  items: { type: Array, required: true },
  isStuck: { type: Boolean, default: false },
})

const largest = computed(() => Math.max(...props.items.map((item) => item.amount)))
const widthOf = (item) => `${(item.amount / largest.value) * 100}%`
</script>

<template>
  <ul
    class="bar-list"
    :class="{ 'bar-list--stuck': isStuck }"
  >
    <li
      v-for="item in items"
      :key="item.id"
      class="bar-list__row"
    >
      <span>{{ item.name }}</span>
      <span class="bar-list__track">
        <span
          class="bar-list__bar"
          :style="{ width: widthOf(item) }"
        />
      </span>
      <strong class="bar-list__amount">{{ item.label }}</strong>
    </li>
  </ul>
</template>

<style scoped lang="scss">
.bar-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;

  &__row {
    display: grid;
    grid-template-columns: 8.5rem 1fr 4.75rem;
    align-items: center;
    gap: var(--space-3);
  }

  &__bar {
    display: block;
    height: 1.375rem;
    border-radius: 3px;
    background: var(--blue);
  }

  &--stuck &__bar {
    background: var(--stuck);
  }

  &__amount {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: end;
  }
}
</style>
