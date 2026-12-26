<script setup lang="ts">
import EvaluationForm from '@/components/judge/EvaluationForm.vue'
import {
  getAllHackathonSubmissions,
  getHackathonsById,
  getMyHackathons,
} from '@/services/hackathonService'
import type { HackathonResponse } from '@/types/hackathon'
import type { SubmissionRespose } from '@/types/submssion'
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const hackathonId = Number(route.params.id)
const hackathon = ref<HackathonResponse | null>(null)
const submissions = ref<SubmissionRespose[]>([])
const selectedSubmissionId = ref<number | null>(null)
const loading = ref(true)
const errorMessage = ref('')
async function loadSubmissions() {
  try {
    hackathon.value = await getHackathonsById(hackathonId)
    submissions.value = await getAllHackathonSubmissions(hackathonId)
  } catch {
    errorMessage.value = 'Failed to submissions'
  } finally {
    loading.value = false
  }
}

function toggleEvaluation(submissionId: number) {
  selectedSubmissionId.value = selectedSubmissionId.value == submissionId ? null : submissionId
}
onMounted(loadSubmissions)
</script>
<template>
  <div>
    <RouterLink to="/judge">Back to Dashboard</RouterLink>
    <p v-if="loading">Loading submissions...</p>
    <p v-else-if="errorMessage">{{ errorMessage }}</p>
    <div v-else-if="hackathon">
      <h1>{{ hackathon.title }}</h1>
      <p>Total Submission: {{ submissions.length }}</p>
      <p v-if="hackathon.resultPublished">Result have been published</p>
      <p v-else-if="Date.now() < Date.parse(hackathon.endDate)">
        Evaluation start after hackathon ends
      </p>
      <p v-if="!submissions.length">No submission yet</p>
      <template v-for="submission in submissions" :key="submission.id">
        <h3>{{ submission.teamName }}</h3>
        <p>{{ submission.description }}</p>
        <p>Tech Stack: {{ submission.techStack }}</p>
        <p v-if="submission.gitHubUrl">GitHub:{{ submission.gitHubUrl }}</p>
        <p v-if="submission.demoUrl">DemoUrl:{{ submission.demoUrl }}</p>
        <p>Submitted At: {{ new Date(submission.submitteAt.toLocaleLowerCase()) }}</p>
        <button
          v-if="!hackathon.resultPublished && Date.now() >= Date.parse(hackathon.endDate)"
          @click="toggleEvaluation(submission.id)"
        >
          {{ selectedSubmissionId === submission.id ? 'Close' : 'Evaluate' }}
        </button>
        <EvaluationForm v-if="selectedSubmissionId===submission.id" :submission-id="submission.id"/>
      </template>
    </div>
  </div>
</template>
