<script setup lang="ts">
import { ref, watch } from 'vue'
import { isAxiosError } from 'axios'
import { getLeaderboard, publishResults } from '@/services/leaderboardService'
import type { LeaderboardResponse } from '@/types/leaderboard'
const props = defineProps<{ hackathonId: number; preview?: boolean }>()
const emit = defineEmits<{ published: [] }>()
const leaderboard = ref<LeaderboardResponse[]>([])
const loading = ref(false)
const publishing = ref(false)
const errorMessage = ref('')
async function loadLeaderboard() {
  loading.value = true
  errorMessage.value = ''
  try {
    leaderboard.value = await getLeaderboard(props.hackathonId, props.preview)
  } catch {
    leaderboard.value = []
    errorMessage.value = 'Failed to load leaderboard'
  } finally {
    loading.value = false
  }
}
async function handlePublish() {
  if (!confirm('Publish results?')) return
  publishing.value = true
  errorMessage.value = ''
  try {
    await publishResults(props.hackathonId)
    emit('published')
  } catch {
    errorMessage.value = 'Failed to publish results'
  } finally {
    publishing.value = false
  }
}
watch(() => [props.hackathonId, props.preview], loadLeaderboard, { immediate: true })
</script>
<template>
  <section class="card space-y-5">
    <div class="flex flex-wrap justify-between items-center gap-3">
      <div class="flex items-center gap-3">
        <h2 class="text-lg font-semibold">Leaderboard</h2>
        <span v-if="preview" class="badge badge-yellow"> Preview </span>
        <span v-else class="badge badge-green"> Published </span>
      </div>
      <button
        class="btn-secondary disabled:opacity-50"
        @click="loadLeaderboard"
        :disabled="loading || publishing"
      >
        Refresh
      </button>
    </div>
    <p v-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <p v-if="loading" class="text-slate-500">Loading leaderboard...</p>
    <div v-else-if="leaderboard.length" class="overflow-x-auto">
      <table class="data-table">
        <thead>
          <tr>
            <th class="w-24">Rank</th>
            <th>Team Name</th>
            <th class="text-right">Average Score</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="team in leaderboard" :key="team.teamId">
            <td>
              <span
                class="inline-flex items-center justify-center w-8 h-8 rounded-full font-semibold"
                :class="{
                  'bg-yellow-100 text-yellow-700': team.rank === 1,
                  'bg-slate-200 text-slate-700': team.rank === 2,
                  'bg-orange-100 text-orange-700': team.rank === 3,
                }"
              >
                {{ team.rank ?? '-' }}
              </span>
            </td>
            <td class="font-semibold">
              {{ team.teamName }}
            </td>
            <td class="text-right">
              <span v-if="team.averageScore != null" class="font-bold text-indigo-600">
                {{ team.averageScore.toFixed(2) }}
              </span>
              <span v-else class="badge badge-yellow"> Pending </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else-if="!errorMessage" class="text-center text-slate-500 py-6">No scores available.</p>
    <div
      v-if="preview && leaderboard.length"
      class="flex justify-end border-t border-slate-200 pt-4"
    >
      <p v-if="leaderboard.some(team => team.rank === null)" class="text-sm text-slate-600">
        All assigned judges must score every submission before publication.
      </p>
      <button v-else class="btn-primary" :disabled="publishing || loading" @click="handlePublish">
        {{ publishing ? 'Publishing...' : 'Publish Results' }}
      </button>
    </div>
  </section>
</template>
