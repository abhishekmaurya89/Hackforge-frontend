<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { isAxiosError } from 'axios'
import JudgeAssignment from '@/components/organizer/JudgeAssignment.vue'
import RegisteredTeams from './RegisteredTeams.vue'
import OrganizerSubmissions from '@/components/organizer/OrganizerSubmissions.vue'
import Leaderboard from '@/components/common/Leaderboard.vue'
import { getAssignedJudges, updateJudges } from '@/services/hackathonService'
import type { JudgeAssignmentView, JudgeOption } from '@/types/hackathon'

const hackathonId = Number(useRoute().params.id)
const hackathon = ref<JudgeAssignmentView | null>(null)
const selectedJudges = ref<JudgeOption[]>([])
const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const changed = computed(() => {
  const assigned = new Set(hackathon.value?.assignedJudges.map((judge) => judge.id))
  return (
    assigned.size !== selectedJudges.value.length ||
    selectedJudges.value.some((judge) => !assigned.has(judge.id))
  )
})

function clearMessages() {
  errorMessage.value = ''
  successMessage.value = ''
}

async function loadHackathon() {
  loading.value = true
  clearMessages()
  try {
    const event = await getAssignedJudges(hackathonId)
    hackathon.value = event
    selectedJudges.value = [...event.assignedJudges]
  } catch {
    errorMessage.value = 'Unable to load this hackathon.'
  } finally {
    loading.value = false
  }
}

async function handleUpdateJudges() {
  const event = hackathon.value
  if (!event || event.resultPublished || saving.value || !changed.value) return
  saving.value = true
  clearMessages()
  try {
    await updateJudges(event.id, { judgeIds: selectedJudges.value.map((judge) => judge.id) })
    event.assignedJudges = [...selectedJudges.value]
    successMessage.value = 'Judge assignments saved.'
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      event.resultPublished = true
      selectedJudges.value = [...event.assignedJudges]
      errorMessage.value = 'Results were published before your changes could be saved.'
    } else {
      errorMessage.value = 'Could not save judge assignments'
    }
  } finally {
    saving.value = false
  }
}

onMounted(loadHackathon)
</script>

<template>
  <section>
    <RouterLink to="/organizer">← Back to dashboard</RouterLink>
    <p v-if="loading" role="status">Loading hackathon…</p>
    <template v-else-if="hackathon">
      <header>
        <p>Manage judges</p>
        <h1>{{ hackathon.title }}</h1>
        <p v-if="hackathon.resultPublished">
          Results have been published. Judge assignments are locked.
        </p>
      </header>
      <JudgeAssignment
        v-model="selectedJudges"
        :disabled="saving"
        :readonly="hackathon.resultPublished"
        @update:model-value="clearMessages"
      />
      <div
        v-if="!hackathon.resultPublished"
      >
        <span v-if="successMessage" role="status">{{
          successMessage
        }}</span>
        <span v-else-if="changed">Unsaved changes</span>
        <button
          type="button"
          :disabled="saving || !changed"
          @click="handleUpdateJudges"
        >
          {{ saving ? 'Saving…' : 'Save Changes' }}
        </button>
      </div>
      <RegisteredTeams :hackathon-id="hackathon.id" />
      <div :key="hackathon.assignedJudges.map(judge => judge.id).join(',')">
        <OrganizerSubmissions :hackathon-id="hackathon.id" />
        <Leaderboard
          :hackathon-id="hackathon.id"
          :preview="!hackathon.resultPublished"
          @published="loadHackathon"
        />
      </div>
    </template>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    <button
      v-if="!loading && !hackathon"
      type="button"
      @click="loadHackathon"
    >
      Try again
    </button>
  </section>
</template>
