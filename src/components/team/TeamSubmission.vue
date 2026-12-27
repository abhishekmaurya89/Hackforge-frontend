<script setup lang="ts">
import { createSubmission, getSubmission, updateSubmission } from '@/services/submissionService'
import type { HackathonResponse } from '@/types/hackathon'
import type { SubmissionRespose } from '@/types/submssion'
import { onMounted, ref } from 'vue'
const props = defineProps<{ teamId: number; hackathon: HackathonResponse }>()
const submission = ref<SubmissionRespose | null>(null)
const form = ref<SubmissionRespose | null>(null)
const loading = ref(true)
const saving = ref(false)
const loadError = ref('')
const errorMessage = ref('')
function canSubmit() {
  const now = Date.now()
  return now >= Date.parse(props.hackathon.endDate)
}
async function loadSubmission() {
  try {
    submission.value = await getSubmission(props.teamId)
  } catch {
    loadError.value = 'Failed to load Submission'
  } finally {
    loading.value = false
  }
}
function openForm() {
  errorMessage.value = ''
  form.value = {
    description: submission.value?.description ?? '',
    techStack: submission.value?.techStack ?? '',
    gitHubUrl: submission.value?.gitHubUrl ?? '',
    demoUrl: submission.value?.demoUrl ?? '',
  }
}

async function saveSubmission() {
  if (!form.value || saving.value) return
  if (!canSubmit) {
    errorMessage.value = 'Submission is closed'
  }
  saving.value = true
  errorMessage.value = ''
  try {
    const request = {
      ...form.value,
      gitHubUrl: form.value.gitHubUrl || null,
      demoUrl: form.value.demoUrl || null,
    }
    if (submission.value) {
      submission.value = await updateSubmission(submission.value.id, request)
    } else {
      submission.value = await createSubmission(props.teamId, request)
    }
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
    <div class="flex justify-between items-center">
      <h3 class="text-lg font-semibold">Project Submission</h3>
      <span v-if="submission && !form" class="badge badge-green"> Submitted </span>
    </div>
    <p v-if="loading" class="text-slate-500">Loading submission...</p>
    <p v-else-if="loadError" class="error">
      {{ loadError }}
    </p>
    <form v-else-if="form" class="space-y-4" @submit.prevent="saveSubmission">
      <div>
        <label for="description" class="label"> Project Description </label>
        <textarea
          class="input"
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
            v-model.trim="form.gitHubUrl"
            type="url"
            placeholder="https://github.com/username/project"
          />
        </div>
        <div>
          <label for="demoUrl" class="label">Demo URL</label>
          <input
            class="input"
            v-model.trim="form.demoUrl"
            type="url"
            placeholder="https://example.com"
          />
        </div>
      </div>
      <p v-if="errorMessage" class="error">
        {{ errorMessage }}
      </p>
      <div class="flex justify-end gap-3">
        <button type="button" class="btn-secondary" :disabled="saving" @click="form = null">
          Cancel
        </button>
        <button type="submit" class="btn-primary" :disabled="saving">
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
        <div v-if="submission.gitHubUrl">
          <h4 class="font-semibold mb-1">GitHub URL</h4>
          <p class="text-indigo-600 break-all">
            {{ submission.gitHubUrl }}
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
          {{ new Date(submission.submitteAt).toLocaleString() }}
        </p>
      </div>
      <p v-else class="text-slate-500">No project submitted yet.</p>
      <button v-if="canSubmit()" class="btn-primary" @click="openForm">
        {{ submission ? 'Edit Submission' : 'Submit Project' }}
      </button>
      <p v-else class="text-sm text-red-600">Submissions are closed.</p>
    </div>
  </div>
</template>
