import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'LandingPage',
      component: () => import('../views/LandingPage.vue'),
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
