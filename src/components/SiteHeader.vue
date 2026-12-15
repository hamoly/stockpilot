<script setup>
import { nextTick, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import SiteLogo from '@/components/SiteLogo.vue'
import { useCart } from '@/composables/useCart'

defineProps({
  links: { type: Array, required: true },
})

const route = useRoute()
const { itemCount } = useCart()
const isMenuOpen = ref(false)
const menuButton = ref(null)

// Following a link closes the menu.
watch(
  () => route.fullPath,
  () => {
    isMenuOpen.value = false
  },
)

async function closeMenu() {
  if (!isMenuOpen.value) return
  isMenuOpen.value = false
  await nextTick()
  menuButton.value.focus()
}
</script>

<template>
  <header
    class="site-header"
    @keydown.escape="closeMenu"
  >
    <SiteLogo />

    <RouterLink
      class="site-header__cart"
      :to="{ path: '/plans', hash: '#cart' }"
    >
      Cart ({{ itemCount }})
    </RouterLink>

    <button
      ref="menuButton"
      type="button"
      class="site-header__toggle"
      aria-controls="site-menu"
      :aria-expanded="isMenuOpen"
      :aria-label="isMenuOpen ? 'Close menu' : 'Open menu'"
      @click="isMenuOpen = !isMenuOpen"
    >
      <svg
        viewBox="0 0 20 20"
        width="20"
        height="20"
        aria-hidden="true"
      >
        <path
          v-if="isMenuOpen"
          d="M4 4l12 12M16 4L4 16"
        />
        <path
          v-else
          d="M2 5h16M2 10h16M2 15h16"
        />
      </svg>
    </button>

    <nav
      id="site-menu"
      class="site-header__nav"
      :class="{ 'site-header__nav--open': isMenuOpen }"
      aria-label="Main"
    >
      <RouterLink
        v-for="link in links"
        :key="link.name"
        class="site-header__link"
        :to="link.path"
      >
        {{ link.meta.navLabel }}
      </RouterLink>
    </nav>
  </header>
</template>

<style scoped lang="scss">
@use '@/styles/breakpoints' as *;
@use '@/styles/layout' as *;

.site-header {
  @include page-padding;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding-block: var(--space-3);
  border-bottom: 1px solid var(--line);

  &__cart {
    display: flex;
    align-items: center;
    min-height: 2.75rem;
    margin-inline-start: auto;
    padding-inline: var(--space-4);
    border: 2px solid var(--blue);
    border-radius: var(--radius);
    font-weight: 600;
    text-decoration: none;
    color: var(--blue);

    &:hover {
      background: var(--tint);
    }

    @include from('desktop') {
      order: 1;
      margin-inline-start: var(--space-4);
    }
  }

  &__toggle {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border: 0;
    border-radius: var(--radius);
    background: var(--blue);
    cursor: pointer;

    path {
      fill: none;
      stroke: var(--paper);
      stroke-width: 2.4;
      stroke-linecap: round;
    }

    @include from('desktop') {
      display: none;
    }
  }

  // Small screens: a panel under the header, shown by the menu button.
  &__nav {
    position: absolute;
    z-index: 10;
    inset-block-start: 100%;
    inset-inline: 0;
    display: none;
    flex-direction: column;
    padding: var(--space-2) 1.25rem var(--space-6);
    border-bottom: 1px solid var(--line);
    background: var(--paper);

    &--open {
      display: flex;
    }

    @include from('desktop') {
      position: static;
      margin-inline-start: auto;
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: var(--space-8);
      padding: 0;
      border: 0;
    }
  }

  &__link {
    display: flex;
    align-items: center;
    min-height: 4rem;
    border-bottom: 1px solid var(--line);
    font-family: var(--font-heading);
    font-size: 1.75rem;
    font-weight: 700;
    text-decoration: none;
    color: var(--ink);

    &[aria-current='page'] {
      color: var(--blue);
    }

    @include from('desktop') {
      min-height: 2.75rem;
      border-bottom: 3px solid transparent;
      font-family: var(--font-body);
      font-size: 1.125rem;
      font-weight: 500;

      &:hover,
      &[aria-current='page'] {
        border-bottom-color: var(--blue);
        color: var(--ink);
      }
    }
  }
}
</style>
