<script setup lang="ts">
import { joinTeam } from '@/services/teamService'
import type { TeamResponse } from '@/types/team'
import { isAxiosError } from 'axios'
import { ref } from 'vue'
const props = defineProps<{ hackathonId: number }>()
const emit = defineEmits<{ joined: [team: TeamResponse] }>()
const inviteCode = ref('')
const loading = ref(false)
const errorMessage = ref('')
async function handleJoinTeam() {
  errorMessage.value = ''
  if (!inviteCode.value.trim()) {
    errorMessage.value = 'Invite code is required'
    return
  }
  loading.value = true
  try {
    const team = await joinTeam({
      hackathonId: props.hackathonId,
      inviteCode: inviteCode.value.trim(),
    })
    emit('joined', team)
  } catch (error) {
    if (isAxiosError(error)) {
      const status = error.response?.status
      if (status === 404) {
        errorMessage.value = 'Invalid invite code for this hackathon'
      } else {
        errorMessage.value = 'Unable to join team'
      }
    } else {
      errorMessage.value = 'Something went wrong'
    }
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <form class="space-y-4" @submit.prevent="handleJoinTeam">
    <div>
      <label for="inviteCode" class="label">Invite Code</label>
      <input
        class="input"
        v-model.trim="inviteCode"
        type="text"
        placeholder="Enter team invite code"
        required
      />
    </div>
    <p v-if="errorMessage" class="error">
      {{ errorMessage }}
    </p>
    <button type="submit" class="btn-primary w-full" :disabled="loading">
      {{ loading ? 'Joining...' : 'Join Team' }}
    </button>
  </form>
</template>
