import { createRouter } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import InventoryView from '@/views/InventoryView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import PlansView from '@/views/PlansView.vue'
import SuppliersView from '@/views/SuppliersView.vue'

// Pages with a `navLabel` appear in the header, the mobile menu and the footer.
export const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: 'StockPilot: inventory intelligence for online stores', navLabel: 'Home' },
  },
  {
    path: '/inventory',
    name: 'inventory',
    component: InventoryView,
    meta: { title: 'Inventory analytics | StockPilot', navLabel: 'Inventory' },
  },
  {
    path: '/suppliers',
    name: 'suppliers',
    component: SuppliersView,
    meta: { title: 'Supplier catalogue | StockPilot', navLabel: 'Suppliers' },
  },
  {
    path: '/plans',
    name: 'plans',
    component: PlansView,
    meta: { title: 'Plans and services | StockPilot', navLabel: 'Plans' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: { title: 'Page not found | StockPilot' },
  },
]

export const navRoutes = routes.filter((route) => route.meta.navLabel)

// The history implementation is passed in so tests can use in-memory history.
export function createAppRouter(history) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition
      if (to.hash) return { el: to.hash }
      if (to.path === from.path) return false
      return { top: 0 }
    },
  })

  router.afterEach((to) => {
    document.title = to.meta.title
  })

  return router
}
