<script setup lang="ts">
import { getSubmission, saveSubmission } from '@/services/submissionService'
import { useEventClock } from '@/composables/useEventClock'
import { isAxiosError } from 'axios'
import type { HackathonResponse } from '@/types/hackathon'
import type { SubmissionRequest, SubmissionResponse } from '@/types/submssion'
import { onMounted, ref } from 'vue'
const props = defineProps<{ teamId: number; hackathon: HackathonResponse }>()
const submission = ref<SubmissionResponse | null>(null)
const form = ref<SubmissionRequest | null>(null)
const loading = ref(true)
const saving = ref(false)
const loadError = ref('')
const errorMessage = ref('')
const now = useEventClock()
function canSubmit(time: number) {
  return !props.hackathon.resultPublished &&
    time >= Date.parse(props.hackathon.startDate) && time < Date.parse(props.hackathon.endDate)
}
async function loadSubmission() {
  try {
    submission.value = await getSubmission(props.teamId)
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 404) {
      loadError.value = 'Failed to load submission'
    }
  } finally {
    loading.value = false
  }
}
function openForm() {
  errorMessage.value = ''
  form.value = {
    description: submission.value?.description ?? '',
    techStack: submission.value?.techStack ?? '',
    githubUrl: submission.value?.githubUrl ?? '',
    demoUrl: submission.value?.demoUrl ?? '',
  }
}

async function handleSubmit() {
  if (!form.value || saving.value) return
  if (!canSubmit(Date.now())) {
    errorMessage.value = 'The submission window is closed.'
    return
  }
  saving.value = true
  errorMessage.value = ''
  try {
    submission.value = await saveSubmission(props.teamId, form.value)
    form.value = null
  } catch {
    errorMessage.value = 'Failed to save'
  } finally {
    saving.value = false
  }
}
onMounted(loadSubmission)
</script>
<template>
  <div class="card space-y-5">
    <div class="flex flex-wrap justify-between items-center gap-3">
      <h3 class="text-lg font-semibold">Project Submission</h3>
      <span v-if="submission && !form" class="badge badge-green"> Submitted </span>
    </div>
    <p v-if="loading" class="text-slate-500">Loading submission...</p>
    <p v-else-if="loadError" class="error">
      {{ loadError }}
    </p>
    <form v-else-if="form" class="space-y-4" @submit.prevent="handleSubmit">
      <div>
        <label for="description" class="label"> Project Description </label>
        <textarea
          class="input"
          id="description"
          maxlength="2000"
          v-model.trim="form.description"
          placeholder="Describe your project and its features"
          rows="5"
          required
        ></textarea>
      </div>
      <div>
        <label for="techStack" class="label">Tech Stack</label>
        <input
          class="input"
          id="techStack"
          maxlength="255"
          v-model.trim="form.techStack"
          placeholder="Spring Boot, Vue, MySQL"
          required
        />
      </div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label for="githubUrl" class="label">GitHub URL</label>
          <input
            class="input"
            id="githubUrl"
            maxlength="255"
            v-model.trim="form.githubUrl"
            type="url"
            required
            placeholder="https://github.com/username/project"
          />
        </div>
        <div>
          <label for="demoUrl" class="label">Demo URL</label>
          <input
            class="input"
            id="demoUrl"
            maxlength="255"
            v-model.trim="form.demoUrl"
            type="url"
            required
            placeholder="https://example.com"
          />
        </div>
      </div>
      <p v-if="errorMessage" class="error">
        {{ errorMessage }}
      </p>
      <p v-if="!canSubmit(now)" class="error">The submission window is closed.</p>
      <div class="flex flex-wrap justify-end gap-3">
        <button type="button" class="btn-secondary" :disabled="saving" @click="form = null">
          Cancel
        </button>
        <button type="submit" class="btn-primary" :disabled="saving || !canSubmit(now)">
          {{ saving ? 'Saving...' : 'Save Submission' }}
        </button>
      </div>
    </form>
    <div v-else class="space-y-5">
      <div v-if="submission" class="space-y-4">
        <div>
          <h4 class="font-semibold mb-1">Project Description</h4>
          <p class="text-slate-600 whitespace-pre-wrap">{{ submission.description }}</p>
        </div>
        <div>
          <h4 class="font-semibold mb-1">Tech Stack</h4>
          <p class="text-slate-600">
            {{ submission.techStack }}
          </p>
        </div>
        <div v-if="submission.githubUrl">
          <h4 class="font-semibold mb-1">GitHub URL</h4>
          <p class="text-indigo-600 break-all">
            {{ submission.githubUrl }}
          </p>
        </div>
        <div v-if="submission.demoUrl">
          <h4 class="font-semibold mb-1">Demo URL</h4>
          <p class="text-indigo-600 break-all">
            {{ submission.demoUrl }}
          </p>
        </div>
        <p class="text-sm text-slate-500 border-t border-slate-200 pt-4">
          Submitted At:
          {{ new Date(submission.submittedAt).toLocaleString() }}
        </p>
      </div>
      <p v-else class="text-slate-500">No project submitted yet.</p>
      <button v-if="canSubmit(now)" class="btn-primary" @click="openForm">
        {{ submission ? 'Edit Submission' : 'Submit Project' }}
      </button>
      <p v-else-if="now < Date.parse(hackathon.startDate)" class="text-sm text-slate-600">
        Submissions open {{ new Date(hackathon.startDate).toLocaleString() }}.
      </p>
      <p v-else class="text-sm text-slate-600">Submissions are closed.</p>
    </div>
  </div>
</template>
