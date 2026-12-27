<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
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
    <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-5 px-4 py-4 sm:px-8">
      <h2 class="text-xl font-extrabold tracking-tight">
        Hack<span class="text-indigo-600">Forge</span>
      </h2>

      <nav
        class="order-last flex w-full flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-slate-600 lg:w-auto"
      >
        <template v-if="authStore.role === 'PARTICIPANT'">
          <RouterLink
            to="/participant"
            class="hover:text-indigo-700"
            exact-active-class="text-indigo-600"
          >
            Explore Hackathons
          </RouterLink>

          <RouterLink
            to="/participant/my-hackathons"
            class="hover:text-indigo-700"
            exact-active-class="text-indigo-600"
          >
            My Hackathons
          </RouterLink>
        </template>

        <RouterLink
          v-else-if="authStore.role === 'JUDGE'"
          to="/judge"
          class="hover:text-indigo-700"
          exact-active-class="text-indigo-600"
        >
          Assigned Hackathons
        </RouterLink>

        <template v-else-if="authStore.role === 'ORGANIZER'">
          <RouterLink
            :to="{ name: 'organizer' }"
            class="hover:text-indigo-700"
            exact-active-class="text-indigo-600"
          >
            Organizer Dashboard
          </RouterLink>

          <RouterLink
            :to="{ name: 'create-hackathon' }"
            class="hover:text-indigo-700"
            exact-active-class="text-indigo-600"
          >
            Create Hackathon
          </RouterLink>
        </template>

        <button
          class="cursor-pointer font-semibold text-slate-600 hover:text-indigo-700"
          type="button"
          @click="handleLogout"
        >
          Logout
        </button>
      </nav>

      <div class="ml-auto flex min-w-0 max-w-full items-center gap-4 text-sm">
        <span class="truncate">
          {{ authStore.user?.name }}
        </span>

        <span class="hidden text-xs font-medium text-slate-500 sm:inline">
          {{ authStore.role }}
        </span>
      </div>
    </div>
  </header>
</template>
