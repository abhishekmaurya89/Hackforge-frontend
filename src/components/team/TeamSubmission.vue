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
  <div>
    <h3>Project Submission</h3>
    <p v-if="loading">Loading submission...</p>
    <p v-else-if="loadError">{{ loadError }}</p>
    <form v-else-if="form" @submit.prevent="saveSubmission">
      <div>
        <label for="description">Project Description</label>
        <textarea id="description" v-model.trim="form.description" rows="5" required></textarea>
      </div>
      <div>
        <label for="techStack">Tech Stack</label>
        <input id="techStack" v-model.trim="form.techStack" required />
      </div>
      <div>
        <label for="githubUrl">GitHub URL</label>
        <input id="githubUrl" v-model.trim="form.gitHubUrl" type="url" />
      </div>
      <div>
        <label for="demoUrl">Demo URL</label>
        <input id="demoUrl" v-model.trim="form.demoUrl" type="url" />
      </div>
      <p v-if="errorMessage">{{ errorMessage }}</p>
      <button type="submit" :disabled="saving">
        {{ saving ? 'Saving...' : 'Save Submission' }}
      </button>
      <button type="button" :disabled="saving" @click="form = null">Cancel</button>
    </form>
    <div v-else>
      <div v-if="submission">
        <h4>Project Description</h4>
        <p>{{ submission.description }}</p>
        <h4>Tech Stack</h4>
        <p>{{ submission.techStack }}</p>
        <p v-if="submission.gitHubUrl">GitHub: {{ submission.gitHubUrl }}</p>
        <p v-if="submission.demoUrl">Demo: {{ submission.demoUrl }}</p>
        <p>
          Submitted At:
          {{ new Date(submission.submitteAt).toLocaleString() }}
        </p>
      </div>
      <p v-else>No project submitted.</p>
      <button v-if="canSubmit()" @click="openForm">
        {{ submission ? 'Edit Submission' : 'Submit Project' }}
      </button>
      <p v-else>Submissions closed.</p>
    </div>
  </div>
</template>
