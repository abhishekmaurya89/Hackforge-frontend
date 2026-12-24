<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const router = useRouter()
function handleLogout() {
  authStore.logout()
  router.replace('/login')
}
</script>

<template>
  <header class="border-b border-slate-200 bg-white">
    <div class="mx-auto flex max-w-6xl items-center gap-5 px-4 py-4 sm:px-8">
      <h2 class="text-xl font-extrabold tracking-tight">
        Hack<span class="text-indigo-600">Forge</span>
      </h2>
      <nav class="hidden text-sm font-medium text-slate-600 hover:text-indigo-700 sm:block">
        <RouterLink v-if="authStore.role == 'PARTICIPANT'" to="/participant"
          >Explore Hackathons</RouterLink
        >
        <RouterLink v-if="authStore.role == 'JUDGE'" to="/judge">Assigned Hackathons</RouterLink>
        <RouterLink v-if="authStore.role == 'ORGANIZER'" to="/organizer"
          >Organizer Dashboard</RouterLink
        >
      </nav>
      <div class="ml-auto flex min-w-0 items-center gap-4 text-sm">
        <span class="truncate">{{ authStore.user?.name }}</span>
        <span class="hidden text-xs font-medium text-slate-500 sm:inline">{{
          authStore.role
        }}</span>
        <button
          class="cursor-pointer font-semibold text-slate-600 hover:text-indigo-700"
          type="button"
          @click="handleLogout"
        >
          Logout
        </button>
      </div>
    </div>
  </header>
</template>
