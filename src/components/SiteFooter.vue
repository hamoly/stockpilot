<script setup>
import { RouterLink } from 'vue-router'
import { company } from '@/data/company'

defineProps({
  links: { type: Array, required: true },
})

const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__company">
      <strong class="site-footer__name">{{ company.name }}</strong>
      <span>{{ company.location }}</span>
      <a :href="`mailto:${company.email}`">{{ company.email }}</a>
    </div>

    <nav
      class="site-footer__nav"
      aria-label="Footer"
    >
      <RouterLink
        v-for="link in links"
        :key="link.name"
        :to="link.path"
      >
        {{ link.meta.navLabel }}
      </RouterLink>
    </nav>

    <p class="site-footer__legal">
      © {{ year }} {{ company.name }}
    </p>

    <p class="site-footer__note">
      Demo site. The store is a sample, and the prices and contact details are examples.
    </p>
  </footer>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;
@use '@/styles/layout' as *;

.site-footer {
  @include page-grid;
  padding-block: var(--space-8);
  font-size: 1rem;
  color: var(--paper);
  background: var(--ink);

  a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    color: inherit;
  }

  &__company {
    @include span(5);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  &__name {
    font-family: var(--font-heading);
    font-size: 1.375rem;
  }

  &__nav {
    @include span(4);
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 0 var(--space-6);
  }

  &__legal {
    @include span(3);
    display: flex;
    align-items: center;
    min-height: 2.75rem;

    @include from('desktop') {
      justify-content: flex-end;
      align-self: start;
    }
  }

  &__note {
    @include span(12);
    padding-block-start: var(--space-4);
    border-top: 1px solid var(--steel);
  }
}
</style>
