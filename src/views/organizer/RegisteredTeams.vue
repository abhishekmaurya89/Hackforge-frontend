<script setup lang="ts">
import { getAllTeams } from '@/services/teamService'
import type { TeamResponse } from '@/types/team'
import { Button, Column, DataTable } from 'primevue'
import { onMounted, ref } from 'vue'
const props = defineProps<{ hackathonId: number }>()
const teams = ref<TeamResponse[]>([])
const loading = ref(false)
const errorMessage = ref('')
async function loadTeams() {
  loading.value = true
  errorMessage.value = ''
  try {
    teams.value = await getAllTeams(props.hackathonId)
  } catch {
    errorMessage.value = 'Failed to load teams'
  } finally {
    loading.value = false
  }
}
function getLeaderName(team: TeamResponse) {
  const leader = team.members.find((member) => member.id === team.leaderId)
  return leader?.name ?? 'Unknown'
}
onMounted(loadTeams)
</script>
<template>
  <section class="card space-y-5">
    <div class="flex justify-between items-center">
      <div class="flex items-center gap-3">
        <h2 class="text-lg font-semibold">Registered Teams</h2>
        <span class="badge badge-grey">
          {{ teams.length }}
        </span>
      </div>
      <button class="btn-secondary disabled:opacity-50" :disabled="loading" @click="loadTeams">
        Refresh
      </button>
    </div>
    <p v-if="loading" class="text-slate-500">Loading teams...</p>
    <p v-else-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <p v-else-if="!teams.length" class="text-center text-slate-500 py-6">
      No teams registered yet.
    </p>
    <div v-else class="overflow-x-auto">
      <table class="data-table">
        <thead>
          <tr>
            <th>Sr. No.</th>
            <th>Team Name</th>
            <th>Team Leader</th>
            <th>Team Size</th>
            <th>Members</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(team, index) in teams" :key="team.id">
            <td>{{ index + 1 }}</td>
            <td class="font-semibold">
              {{ team.name }}
            </td>
            <td>
              {{ getLeaderName(team) }}
            </td>
            <td>
              <span class="badge badge-blue">
                {{ team.members.length }}
              </span>
            </td>
            <td>
              <div class="flex flex-wrap gap-2">
                <span v-for="member in team.members" :key="member.id" class="badge badge-grey">
                  {{ member.name }}
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
