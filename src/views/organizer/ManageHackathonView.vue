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
  <section class="space-y-6">
    <RouterLink to="/organizer" class="text-sm text-indigo-600 hover:underline">
      Back to Dashboard
    </RouterLink>
    <p v-if="loading" class="text-slate-500" role="status">Loading hackathon...</p>
    <template v-else-if="hackathon">
      <header>
        <p class="text-sm text-slate-500 mb-1">Manage Hackathon</p>
        <h1 class="page-title">
          {{ hackathon.title }}
        </h1>
        <p
          v-if="hackathon.resultPublished"
          class="bg-green-50 text-green-700 text-sm rounded-lg p-3 mt-4"
        >
          Results have been published.
        </p>
      </header>
      <JudgeAssignment
        v-model="selectedJudges"
        :disabled="saving"
        :readonly="hackathon.resultPublished"
        @update:model-value="clearMessages"
      />
      <div v-if="!hackathon.resultPublished" class="flex flex-wrap justify-end items-center gap-4">
        <span v-if="successMessage" class="text-sm text-green-700" role="status">
          {{ successMessage }}
        </span>
        <span v-else-if="changed" class="text-sm text-amber-600"> Unsaved changes </span>
        <button
          type="button"
          class="btn-primary"
          :disabled="saving || !changed"
          @click="handleUpdateJudges"
        >
          {{ saving ? 'Saving...' : 'Save Changes' }}
        </button>
      </div>
      <RegisteredTeams :hackathon-id="hackathon.id" />
      <div :key="hackathon.assignedJudges.map((judge) => judge.id).join(',')" class="space-y-6">
        <OrganizerSubmissions :hackathon-id="hackathon.id" />
        <Leaderboard
          :hackathon-id="hackathon.id"
          :preview="!hackathon.resultPublished"
          @published="loadHackathon"
        />
      </div>
    </template>
    <p v-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <button
      v-if="!loading && !hackathon"
      type="button"
      class="btn-secondary"
      @click="loadHackathon"
    >
      Try Again
    </button>
  </section>
</template>
