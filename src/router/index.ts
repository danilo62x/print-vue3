import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    // Public site (navbar + footer)
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/produtos',
      name: 'products',
      component: () => import('@/views/public/ProductsView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/produtos/:slug',
      name: 'product-detail',
      component: () => import('@/views/public/ProductDetailView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/orcamento',
      name: 'quote',
      component: () => import('@/views/public/QuoteView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/meus-pedidos',
      name: 'my-orders',
      component: () => import('@/views/public/MyOrdersView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // App (guarded, sidebar layout)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/pedidos',
      name: 'orders',
      component: () => import('@/views/app/OrdersView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/producao',
      name: 'production',
      component: () => import('@/views/app/ProductionBoardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/orcamentos',
      name: 'quotes',
      component: () => import('@/views/app/QuotesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/produtos',
      name: 'products-admin',
      component: () => import('@/views/app/ProductsAdminView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/clientes',
      name: 'clients',
      component: () => import('@/views/app/ClientsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
