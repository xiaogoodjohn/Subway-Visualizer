import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' };
    }
    if (to.path !== from.path) {
      return { top: 0, left: 0 };
    }
    return undefined;
  },
  routes: [
    {
      path: '/',
      name: 'LandingPage',
      component: () => import('../views/LandingPage.vue'),
    },
    {
      path: '/lines',
      name: 'LinesDirectoryPage',
      component: () => import('../views/LinesDirectoryPage.vue'),
    },
    {
      path: '/about',
      name: 'AboutPage',
      component: () => import('../views/AboutPage.vue'),
    },
    {
      path: '/account',
      name: 'AccountPage',
      component: () => import('../views/AccountPage.vue'),
    },
    {
      path: '/login',
      redirect: '/account',
    },
    {
      path: '/users',
      redirect: '/account',
    },
    {
      path: '/map/:city?/:line?',
      name: 'MapViewPage',
      component: () => import('../views/MapViewPage.vue'),
    },
    {
      path: '/submit',
      name: 'SubmitProgressPage',
      component: () => import('../views/SubmitProgressPage.vue'),
    },
    {
      path: '/admin',
      name: 'AdminPage',
      component: () => import('../views/AdminPage.vue'),
    },
    {
      path: '/main',
      redirect: '/map',
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
});

export default router;
