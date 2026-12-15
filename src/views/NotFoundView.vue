<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="not-found">
    <h1>We can't find that page</h1>
    <p>The link may be out of date.</p>
    <RouterLink
      class="button"
      to="/"
    >
      Go to the home page
    </RouterLink>
  </section>
</template>

<style scoped lang="scss">
@use '@/styles/layout' as *;

.not-found {
  @include page-padding;
  padding-block: var(--space-14);
}
</style>
