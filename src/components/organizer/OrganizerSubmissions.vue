<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getAllHackathonSubmissions } from '@/services/hackathonService'
import { getEvaluationProgress } from '@/services/evaluationService'
import type { SubmissionRespose } from '@/types/submssion'
import type { EvaluationProgressResponse } from '@/types/evaluation'
const props = defineProps<{ hackathonId: number }>()
const submissions = ref<SubmissionRespose[]>([])
const progress = ref<EvaluationProgressResponse[]>([])
const loading = ref(false)
const errorMessage = ref('')
async function loadSubmissions() {
  loading.value = true
  errorMessage.value = ''
  progress.value = []
  try {
    const [projects, reviews] = await Promise.all([
      getAllHackathonSubmissions(props.hackathonId),
      getEvaluationProgress(props.hackathonId),
    ])
    submissions.value = projects
    progress.value = reviews
  } catch {
    errorMessage.value = 'Failed to load submission'
  } finally {
    loading.value = false
  }
}
function getReviewStatus(teamId: number) {
  const review = progress.value.find((item) => item.teamId === teamId)
  if (!review) return 'Progress unavalable'
  const completed = review.completedReviews
  const pending = review.pendingJudgeNames
  const total = completed + pending.length
  if (!total) return 'No judges assigned'
  if (!pending.length) return `${completed}/${total} Completed`
  return `${completed}/${total} Reviewed — Pending: ${pending.join(', ')}`
}
onMounted(loadSubmissions)
</script>
<template>
  <div>
    <h2>Team Submissions</h2>
    <button @click="loadSubmissions" :disabled="loading">Refresh</button>
    <p v-if="loading">Loading submissions...</p>
    <div v-else>
      <p v-if="errorMessage">{{ errorMessage }}</p>
      <p v-if="!errorMessage && !submissions.length">No submissions yet.</p>
      <article v-for="submission in submissions" :key="submission.id">
        <h3>{{ submission.teamName }}</h3>
        <p>{{ submission.description }}</p>
        <p>Tech Stack: {{ submission.techStack }}</p>
        <p v-if="submission.gitHubUrl">GitHub: {{ submission.gitHubUrl }}</p>
        <p v-if="submission.demoUrl">Demo: {{ submission.demoUrl }}</p>
        <p>Evaluation: {{ getReviewStatus(submission.teamId) }}</p>
        <hr />
      </article>
    </div>
  </div>
</template>
