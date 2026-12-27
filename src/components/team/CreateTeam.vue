<script setup lang="ts">
import { createTeam } from '@/services/teamService'
import type { TeamResponse } from '@/types/team'
import { isAxiosError } from 'axios'
import { ref } from 'vue'
const props = defineProps<{ hackathonId: number }>()
const emit = defineEmits<{ created: [team: TeamResponse] }>()
const teamName = ref('')
const loading = ref(false)
const errorMessage = ref('')
async function handleCreateTeam() {
  errorMessage.value = ''
  if (!teamName.value.trim()) {
    errorMessage.value = 'Team name is required'
    return
  }
  loading.value = true
  try {
    const team = await createTeam(props.hackathonId, { name: teamName.value.trim() })
    emit('created', team)
  } catch (error) {
    if (isAxiosError(error) && error.response?.status == 409) {
      errorMessage.value = 'You already belong to a team or registration is closed'
    } else {
      errorMessage.value = 'Failed to create team'
    }
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <form class="space-y-4" @submit.prevent="handleCreateTeam">
    <div>
      <label for="teamName" class="label">Team Name</label>
      <input
        class="input"
        v-model.trim="teamName"
        type="text"
        placeholder="Enter your team name"
        required
      />
    </div>
    <p v-if="errorMessage" class="error">
      {{ errorMessage }}
    </p>
    <button type="submit" class="btn-primary w-full" :disabled="loading">
      {{ loading ? 'Creating...' : 'Create Team' }}
    </button>
  </form>
</template>
