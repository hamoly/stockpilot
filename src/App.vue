<script setup>
import { RouterView } from 'vue-router'
import SiteFooter from '@/components/SiteFooter.vue'
import SiteHeader from '@/components/SiteHeader.vue'
import { navRoutes } from '@/router'
</script>

<template>
  <div class="app">
    <a
      class="skip-link"
      href="#main"
    >Skip to content</a>
    <SiteHeader :links="navRoutes" />
    <main
      id="main"
      class="app__main"
      tabindex="-1"
    >
      <RouterView />
    </main>
    <SiteFooter :links="navRoutes" />
  </div>
</template>

<style scoped lang="scss">
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  &__main {
    flex: 1;

    &:focus {
      outline: none;
    }
  }
}

.skip-link {
  position: absolute;
  z-index: 20;
  inset-block-start: var(--space-2);
  inset-inline-start: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--paper);
  transform: translateY(-200%);

  &:focus {
    transform: none;
  }
}
</style>
