import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('@/views/DashboardView.vue') },
    { path: '/taylor', component: () => import('@/views/TaylorView.vue') },
    { path: '/trig', component: () => import('@/views/TrigView.vue') },
    { path: '/inv', component: () => import('@/views/InvView.vue') },
    { path: '/tabla', component: () => import('@/views/TablaView.vue') },
  ],
})
