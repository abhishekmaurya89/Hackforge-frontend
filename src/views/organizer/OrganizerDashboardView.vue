<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { EventView } from '@/types/hackathon'
import { getMyHackathons } from '@/services/hackathonService'
const hackathons = ref<EventView[]>([])
const loading = ref(false)
const errorMessage = ref('')
async function loadHackathon() {
  loading.value = true
  errorMessage.value = ''
  try {
    hackathons.value = await getMyHackathons()
  } catch {
    errorMessage.value = 'Failed to load hackathons'
  } finally {
    loading.value = false
  }
}
onMounted(loadHackathon)
</script>
<template>
  <section class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="page-title">Organizer Dashboard</h1>
      <RouterLink to="/organizer/hackathons/create" class="btn-primary">
        Create Hackathon
      </RouterLink>
    </div>
    <div class="card space-y-5">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <h2 class="text-lg font-semibold">My Hackathons</h2>
          <span class="badge badge-grey">
            {{ hackathons.length }}
          </span>
        </div>

        <button
          class="btn-secondary disabled:opacity-50"
          :disabled="loading"
          @click="loadHackathon"
        >
          Refresh
        </button>
      </div>
      <p v-if="loading" class="text-slate-500">Loading hackathons...</p>
      <p v-else-if="errorMessage" class="error" role="alert">
        {{ errorMessage }}
      </p>
      <p v-else-if="!hackathons.length" class="text-center text-slate-500 py-6">
        No hackathons created yet.
      </p>
      <div v-else class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Hackathon Name</th>
              <th>Assigned Judges</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(hackathon, index) in hackathons" :key="hackathon.id">
              <td>{{ index + 1 }}</td>
              <td class="font-medium">
                {{ hackathon.title }}
              </td>
              <td>
                <span class="badge badge-blue">
                  {{ hackathon.judgeIds.length }}
                </span>
              </td>
              <td>
                <RouterLink
                  :to="`/organizer/hackathons/${hackathon.id}/manage`"
                  class="text-indigo-600 font-medium hover:underline"
                >
                  Manage
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
