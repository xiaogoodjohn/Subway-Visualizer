import { createRouter, createWebHistory } from 'vue-router';
import LandingPage from '../views/LandingPage.vue';
import AboutPage from '../views/AboutPage.vue';
import AccountPage from '../views/AccountPage.vue';
import MapViewPage from '../views/MapViewPage.vue';
import SubmitProgressPage from '../views/SubmitProgressPage.vue';
import AdminPage from '../views/AdminPage.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'LandingPage',
      component: LandingPage,
    },
    {
      path: '/about',
      name: 'AboutPage',
      component: AboutPage,
    },
    {
      path: '/account',
      name: 'AccountPage',
      component: AccountPage,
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
      component: MapViewPage,
    },
    {
      path: '/submit',
      name: 'SubmitProgressPage',
      component: SubmitProgressPage,
    },
    {
      path: '/admin',
      name: 'AdminPage',
      component: AdminPage,
    },
    {
      path: '/main',
      redirect: '/map',
    },
  ],
});

export default router;
