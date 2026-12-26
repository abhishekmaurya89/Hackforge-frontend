import MainLayout from '@/layouts/MainLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import JudgeDashboardView from '@/views/judge/JudgeDashboardView.vue'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView },
    { path: '/register', name: 'register', component: RegisterView },
    { path: '/', redirect: '/login' },
    {
      path: '/organizer',
      component: MainLayout,
      beforeEnter: () => useAuthStore().role === 'ORGANIZER' || { name: 'login' },
      children: [
        {
          path: '',
          name: 'organizer',
          component: () => import('@/views/organizer/OrganizerDashboardView.vue'),
        },
        {
          path: 'hackathons/create',
          name: 'create-hackathon',
          component: () => import('@/views/organizer/CreateHackathonView.vue'),
        },
        {
          path: 'hackathons/:id(\\d+)/manage',
          name: 'manage-hackathon',
          component: () => import('@/views/organizer/ManageHackathonView.vue'),
        },
      ],
    },
    {
      path: '/participant',
      component: MainLayout,
      beforeEnter: () => useAuthStore().role === 'PARTICIPANT' || { name: 'login' },

      children: [
        {
          path: '',
          name: 'participant',
          component: () => import('@/views/participant/ExploreHackathonView.vue'),
        },
        {
          path: 'hackathons/:id(\\d+)',
          name: 'hackathon-details',
          component: () => import('@/views/participant/HackathonDetailsView.vue'),
        },
        {
          path: 'my-hackathons',
          name: 'my-hackathons',
          component: () => import('@/views/participant/MyHackathonsView.vue'),
        },
        {
          path: 'hackathons/:id(\\d+)/workspace',
          name: 'team-workspace',
          component: () => import('@/views/participant/TeamWorkSpaceView.vue'),
        },
      ],
    },
    {
      path:'judge',
      name:'judge-dashboard',
      component:JudgeDashboardView,
    }
  ],
})

export default router
