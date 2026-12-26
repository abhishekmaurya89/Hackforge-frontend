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
  <div>
    <h2>{{ preview ? 'Leaderboard Preview' : 'Leaderboard' }}</h2>
    <button @click="loadLeaderboard" :disabled="loading">Refresh</button>
    <p v-if="errorMessage">{{ errorMessage }}</p>
    <p v-if="loading">Loading leaderboard...</p>
    <table v-else-if="leaderboard.length">
      <thead>
        <tr>
          <th>Rank</th>
          <th>Team</th>
          <th>Average Score</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="team in leaderboard" :key="team.teamId">
          <td>{{ team.rank ?? '-' }}</td>
          <td>{{ team.teamName }}</td>
          <td>{{ team.averageScore?.toFixed(2) ?? 'Pending' }}</td>
        </tr>
      </tbody>
    </table>
    <p v-else-if="!errorMessage">No scores available.</p>
    <button
      v-if="preview && leaderboard.length"
      :disabled="publishing || loading"
      @click="handlePublish"
    >
      {{ publishing ? 'Publishing...' : 'Publish Results' }}
    </button>
  </div>
</template>
