<script setup>
const props = defineProps({
  quantity: { type: Number, required: true },
  max: { type: Number, required: true },
  itemName: { type: String, required: true },
})

const emit = defineEmits(['change'])

function readInput(event) {
  const typed = Number.parseInt(event.target.value, 10)
  const accepted = Number.isNaN(typed) ? props.quantity : Math.min(props.max, Math.max(1, typed))
  emit('change', accepted)
  // Show the accepted number, in case the typed one was empty or out of range.
  event.target.value = accepted
}
</script>

<template>
  <div class="quantity">
    <button
      type="button"
      class="quantity__button"
      :aria-label="`One fewer: ${itemName}`"
      :disabled="quantity <= 1"
      @click="emit('change', quantity - 1)"
    >
      −
    </button>
    <input
      class="quantity__input"
      type="number"
      min="1"
      :max="max"
      :value="quantity"
      :aria-label="`Quantity: ${itemName}`"
      @change="readInput"
    >
    <button
      type="button"
      class="quantity__button"
      :aria-label="`One more: ${itemName}`"
      :disabled="quantity >= max"
      @click="emit('change', quantity + 1)"
    >
      +
    </button>
  </div>
</template>

<style scoped lang="scss">
.quantity {
  display: flex;
  overflow: hidden;
  border: 1px solid var(--steel);
  border-radius: var(--radius);

  &__button,
  &__input {
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border: 0;
    font: inherit;
    font-weight: 600;
    text-align: center;
    background: var(--paper);
  }

  &__button {
    font-size: 1.5rem;
    line-height: 1;
    color: var(--blue);
    cursor: pointer;

    &:hover {
      background: var(--tint);
    }

    &:disabled {
      color: var(--line);
      background: var(--paper);
      cursor: not-allowed;
    }
  }

  &__input {
    border-inline: 1px solid var(--line);
    color: var(--ink);
    appearance: textfield;

    &::-webkit-inner-spin-button,
    &::-webkit-outer-spin-button {
      margin: 0;
      appearance: none;
    }
  }
}
</style>
