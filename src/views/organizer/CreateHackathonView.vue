<script setup lang="ts">
import { reactive, ref } from 'vue'
import JudgeAssignment from '@/components/organizer/JudgeAssignment.vue'
import { CreateHackathon } from '@/services/hackathonService'
import type { CreateHackathonRequest, JudgeOption } from '@/types/hackathon'
const selectedJudges = ref<JudgeOption[]>([])
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const form = reactive<CreateHackathonRequest>({
  title: '',
  theme: '',
  description: '',
  problemStatement: '',
  expectedOutcome: '',
  maxTeamSize: 4,
  registrationDeadline: '',
  startDate: '',
  endDate: '',
})
async function handleCreate() {
  if (loading.value) return
  errorMessage.value = ''
  successMessage.value = ''
  if (
    !form.title.trim() ||
    !form.theme.trim() ||
    !form.problemStatement.trim() ||
    !form.expectedOutcome.trim()
  ) {
    errorMessage.value = 'Complete all required fields.'
    return
  }
  if (!Number.isInteger(form.maxTeamSize) || form.maxTeamSize < 1) {
    errorMessage.value = 'Maximum team size must be a whole number greater than zero.'
    return
  }
  const deadline = new Date(form.registrationDeadline).getTime()
  const start = new Date(form.startDate).getTime()
  const end = new Date(form.endDate).getTime()
  if (![deadline, start, end].every(Number.isFinite)) {
    errorMessage.value = 'Please complete all three dates.'
    return
  }
  if (deadline >= start) {
    errorMessage.value = 'The registration deadline must be before the start date.'
    return
  }
  if (start >= end) {
    errorMessage.value = 'The end date must be after the start date.'
    return
  }
  loading.value = true
  try {
    const created = await CreateHackathon({
      ...form,
      title: form.title.trim(),
      theme: form.theme.trim(),
      description: form.description?.trim(),
      problemStatement: form.problemStatement.trim(),
      expectedOutcome: form.expectedOutcome.trim(),
      judgeIds: selectedJudges.value.map((judge) => judge.id),
    })
    successMessage.value = `Hackathon "${created.title}" created successfully`
    form.description = ''
    form.title = ''
    form.theme = ''
    form.problemStatement = ''
    form.expectedOutcome = ''
    form.judgeIds = []
  } catch {
    errorMessage.value = 'Unable to create the hackathon. Please check your details and try again.'
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <section class="space-y-6">
    <RouterLink class="text-sm text-indigo-600 hover:underline" to="/organizer"
      >← Back to dashboard</RouterLink
    >
    <h1 class="page-title">Create a Hackathon</h1>
    <form
      id="create-hackathon"
      class="card grid gap-5 sm:grid-cols-2"
      @submit.prevent="handleCreate"
    >
      <div class="min-w-0">
        <label class="label" for="title">Hackathon title</label>
        <input
          id="title"
          class="input"
          maxlength="255"
          v-model.trim="form.title"
          type="text"
          required
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="theme">Theme</label>
        <input
          id="theme"
          class="input"
          maxlength="255"
          v-model.trim="form.theme"
          type="text"
          required
        />
      </div>
      <div class="min-w-0 sm:col-span-2">
        <label class="label" for="description">Description (optional)</label>
        <textarea
          id="description"
          class="input"
          maxlength="2000"
          v-model.trim="form.description"
          rows="3"
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="problem-statement">Problem statement</label>
        <textarea
          id="problem-statement"
          class="input"
          maxlength="2000"
          v-model.trim="form.problemStatement"
          rows="4"
          required
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="expected-outcome">Expected outcome</label>
        <textarea
          id="expected-outcome"
          class="input"
          maxlength="1000"
          v-model.trim="form.expectedOutcome"
          rows="4"
          required
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="max-team-size">Maximum team size</label>
        <input
          class="input"
          v-model.number="form.maxTeamSize"
          type="number"
          min="1"
          step="1"
          required
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="registration-deadline">Registration deadline</label>
        <input class="input" v-model="form.registrationDeadline" type="datetime-local" required />
      </div>
      <div class="min-w-0">
        <label class="label" for="start-date">Start date</label>
        <input
          id="start-date"
          class="input"
          v-model="form.startDate"
          type="datetime-local"
          required
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="end-date">End date</label>
        <input id="end-date" class="input" v-model="form.endDate" type="datetime-local" required />
      </div>
    </form>
    <JudgeAssignment v-model="selectedJudges" :disabled="loading" />
    <p v-if="successMessage" role="status" class="text-emerald-700">{{ successMessage }}</p>
    <p v-if="errorMessage" role="alert" class="text-rose-700">{{ errorMessage }}</p>
    <div class="flex justify-end">
      <button type="submit" form="create-hackathon" class="btn-primary" :disabled="loading">
        {{ loading ? 'Creating...' : 'Create hackathon' }}
      </button>
    </div>
  </section>
</template>
