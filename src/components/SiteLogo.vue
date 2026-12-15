<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <RouterLink
    class="logo"
    to="/"
  >
    <img
      src="/favicon.svg"
      alt=""
      width="26"
      height="26"
    >
    StockPilot
  </RouterLink>
</template>

<style scoped lang="scss">
.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  min-height: 2.75rem;
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 700;
  text-decoration: none;
  color: inherit;
}
</style>
