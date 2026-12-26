import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import MainLayout from '@/layouts/MainLayout.vue'
import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import OrganizerDashboardView from '@/views/organizer/OrganizerDashboardView.vue'
import CreateHackathonView from '@/views/organizer/CreateHackathonView.vue'
import ManageHackathonView from '@/views/organizer/ManageHackathonView.vue'
import ExploreHackathonView from '@/views/participant/ExploreHackathonView.vue'
import HackathonDetailsView from '@/views/participant/HackathonDetailsView.vue'
import MyHackathonsView from '@/views/participant/MyHackathonsView.vue'
import TeamWorkSpaceView from '@/views/participant/TeamWorkSpaceView.vue'
import JudgeDashboardView from '@/views/judge/JudgeDashboardView.vue'
import JudgeSubmissionsView from '@/views/judge/JudgeSubmissionView.vue'

function checkRole(requiredRole: string) {
  const role = useAuthStore().role

  if (!role) return '/login'

  if (role !== requiredRole) {
    return `/${role.toLowerCase()}`
  }
}

function guestOnly() {
  const role = useAuthStore().role

  if (role) return `/${role.toLowerCase()}`
}

const router = createRouter({
  history: createWebHistory(),

  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: LoginView, beforeEnter: guestOnly },
    { path: '/register', name: 'register', component: RegisterView, beforeEnter: guestOnly },

    {
      path: '/organizer',
      component: MainLayout,
      beforeEnter: () => checkRole('ORGANIZER'),
      children: [
        { path: '', name: 'organizer', component: OrganizerDashboardView },
        { path: 'hackathons/create', name: 'create-hackathon', component: CreateHackathonView },
        { path: 'hackathons/:id/manage', name: 'manage-hackathon', component: ManageHackathonView },
      ],
    },

    {
      path: '/participant',
      component: MainLayout,
      beforeEnter: () => checkRole('PARTICIPANT'),
      children: [
        { path: '', name: 'participant', component: ExploreHackathonView },
        { path: 'hackathons/:id', name: 'hackathon-details', component: HackathonDetailsView },
        { path: 'my-hackathons', name: 'my-hackathons', component: MyHackathonsView },
        { path: 'hackathons/:id/workspace', name: 'team-workspace', component: TeamWorkSpaceView },
      ],
    },

    {
      path: '/judge',
      component: MainLayout,
      beforeEnter: () => checkRole('JUDGE'),
      children: [
        { path: '', name: 'judge', component: JudgeDashboardView },
        { path: 'hackathons/:id/submissions', component: JudgeSubmissionsView },
      ],
    },

    { path: '/:pathMatch(.*)*', redirect: '/login' },
  ],
})

export default router
