<script setup lang="ts">
import { reactive, ref } from 'vue'
import { isAxiosError } from 'axios'
import JudgeAssignment from '@/components/organizer/JudgeAssignment.vue'
import { createHackathon, updateHackathonDetails } from '@/services/hackathonService'
import type { HackathonDetails, HackathonResponse, JudgeOption } from '@/types/hackathon'

const props = defineProps<{ initial?: HackathonResponse }>()
const emit = defineEmits<{ updated: [event: HackathonResponse]; cancel: [] }>()
const formId = props.initial ? 'edit-hackathon' : 'create-hackathon'
const selectedJudges = ref<JudgeOption[]>([])
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const form = reactive<HackathonDetails>({
  title: props.initial?.title ?? '',
  theme: props.initial?.theme ?? '',
  description: props.initial?.description ?? '',
  problemStatement: props.initial?.problemStatement ?? '',
  expectedOutcome: props.initial?.expectedOutcome ?? '',
  maxTeamSize: props.initial?.maxTeamSize ?? 4,
  registrationDeadline: props.initial?.registrationDeadline ?? '',
  startDate: props.initial?.startDate ?? '',
  endDate: props.initial?.endDate ?? '',
})

function validateForm() {
  if (!form.title || !form.theme || !form.problemStatement || !form.expectedOutcome) {
    return 'Complete all required fields.'
  }
  if (Date.parse(form.registrationDeadline) >= Date.parse(form.startDate)) {
    return 'The registration deadline must be before the start date.'
  }
  if (Date.parse(form.startDate) >= Date.parse(form.endDate)) {
    return 'The end date must be after the start date.'
  }
  return ''
}
async function createEvent() {
  const judgeIds = selectedJudges.value.map((judge) => judge.id)
  const created = await createHackathon({ ...form, judgeIds })
  successMessage.value = `Hackathon "${created.title}" created successfully`
  form.title = ''
  form.theme = ''
  form.description = ''
  form.problemStatement = ''
  form.expectedOutcome = ''
  selectedJudges.value = []
}
async function saveHackathon() {
  if (loading.value) return
  successMessage.value = ''
  errorMessage.value = validateForm()
  if (errorMessage.value) return
  loading.value = true
  try {
    if (props.initial) {
      const updated = await updateHackathonDetails(props.initial.id, form)
      emit('updated', updated)
    } else {
      await createEvent()
    }
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined
    if (status === 422) {
      errorMessage.value = 'The team size limit is smaller than an existing team.'
    } else if (status === 409) {
      errorMessage.value =
        'The dates conflict with existing work'
    } else {
      errorMessage.value = 'Unable to save the hackathon'
    }
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <div class="space-y-6">
    <form :id="formId" class="card grid gap-5 sm:grid-cols-2" @submit.prevent="saveHackathon">
      <div class="min-w-0">
        <label class="label" for="title">Hackathon title</label>
        <input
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
          class="input"
          maxlength="2000"
          v-model.trim="form.description"
          rows="3"
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="problem-statement">Problem statement</label>
        <textarea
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
        <input
          class="input"
          v-model="form.registrationDeadline"
          type="datetime-local"
          step="any"
          required
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="start-date">Start date</label>
        <input
          class="input"
          v-model="form.startDate"
          type="datetime-local"
          step="any"
          required
        />
      </div>
      <div class="min-w-0">
        <label class="label" for="end-date">End date</label>
        <input
          class="input"
          v-model="form.endDate"
          type="datetime-local"
          step="any"
          required
        />
      </div>
    </form>
    <JudgeAssignment v-if="!initial" v-model="selectedJudges" :disabled="loading" />
    <p v-if="successMessage" role="status" class="text-emerald-700">{{ successMessage }}</p>
    <p v-if="errorMessage" role="alert" class="text-rose-700">{{ errorMessage }}</p>
    <div class="flex flex-wrap justify-end gap-3">
      <button
        v-if="initial"
        type="button"
        class="btn-secondary"
        :disabled="loading"
        @click="emit('cancel')"
      >
        Cancel
      </button>
      <button type="submit" :form="formId" class="btn-primary" :disabled="loading">
        <span v-if="loading">Saving...</span>
        <span v-else-if="initial">Save Changes</span>
        <span v-else>Create hackathon</span>
      </button>
    </div>
  </div>
</template>
