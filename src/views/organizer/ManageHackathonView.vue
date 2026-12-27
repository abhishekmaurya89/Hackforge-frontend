<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { isAxiosError } from 'axios'
import HackathonForm from '@/components/organizer/HackathonForm.vue'
import JudgeAssignment from '@/components/organizer/JudgeAssignment.vue'
import RegisteredTeams from './RegisteredTeams.vue'
import OrganizerSubmissions from '@/components/organizer/OrganizerSubmissions.vue'
import Leaderboard from '@/components/common/Leaderboard.vue'
import { getAssignedJudges, getHackathonsById, updateJudges } from '@/services/hackathonService'
import type { HackathonResponse, JudgeAssignmentView, JudgeOption } from '@/types/hackathon'

const hackathonId = Number(useRoute().params.id)
const hackathon = ref<JudgeAssignmentView | null>(null)
const selectedJudges = ref<JudgeOption[]>([])
const eventToEdit = ref<HackathonResponse | null>(null)
const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const savedJudgeIds = computed(() => {
  if (!hackathon.value) return []
  return hackathon.value.assignedJudges.map((judge) => judge.id)
})

const judgesChanged = computed(() => {
  if (selectedJudges.value.length !== savedJudgeIds.value.length) return true
  return selectedJudges.value.some((judge) => !savedJudgeIds.value.includes(judge.id))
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

async function editDetails() {
  const event = hackathon.value
  if (!event || event.resultPublished || loading.value || saving.value) return
  loading.value = true
  clearMessages()
  try {
    const details = await getHackathonsById(event.id)
    if (details.resultPublished) {
      event.resultPublished = true
    } else {
      eventToEdit.value = details
    }
  } catch {
    errorMessage.value = 'Unable to load hackathon details.'
  } finally {
    loading.value = false
  }
}

function detailsSaved(details: HackathonResponse) {
  if (hackathon.value) hackathon.value.title = details.title
  eventToEdit.value = null
  successMessage.value = 'Hackathon details saved.'
}

async function handleUpdateJudges() {
  const event = hackathon.value
  if (!event || event.resultPublished || saving.value || !judgesChanged.value) return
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
    <template v-else-if="eventToEdit">
      <h1 class="page-title">Edit Hackathon</h1>
      <HackathonForm :initial="eventToEdit" @updated="detailsSaved" @cancel="eventToEdit = null" />
    </template>
    <template v-else-if="hackathon">
      <header>
        <p class="text-sm text-slate-500 mb-1">Manage Hackathon</p>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h1 class="page-title min-w-0 wrap-anywhere">{{ hackathon.title }}</h1>
          <button
            v-if="!hackathon.resultPublished"
            type="button"
            class="btn-secondary"
            :disabled="saving"
            @click="editDetails"
          >
            Edit Hackathon
          </button>
        </div>
        <p v-if="successMessage" role="status" class="mt-2 text-sm text-green-700">
          {{ successMessage }}
        </p>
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
        <span v-if="judgesChanged" class="text-sm text-amber-600"> Unsaved changes </span>
        <button
          type="button"
          class="btn-primary"
          :disabled="saving || !judgesChanged"
          @click="handleUpdateJudges"
        >
          {{ saving ? 'Saving...' : 'Save Changes' }}
        </button>
      </div>
      <RegisteredTeams :hackathon-id="hackathon.id" />
      <!-- Reload scores when the organizer saves a different set of judges. -->
      <div :key="savedJudgeIds.join(',')" class="space-y-6">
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
