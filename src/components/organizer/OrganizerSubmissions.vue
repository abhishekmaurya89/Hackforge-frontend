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
  <section class="card space-y-5">
    <div class="flex justify-between items-center">
      <div class="flex items-center gap-3">
        <h2 class="text-lg font-semibold">Team Submissions</h2>
        <span class="badge badge-grey">
          {{ submissions.length }}
        </span>
      </div>
      <button
        class="btn-secondary disabled:opacity-50"
        @click="loadSubmissions"
        :disabled="loading"
      >
        Refresh
      </button>
    </div>
    <p v-if="loading" class="text-slate-500">Loading submissions...</p>
    <div v-else class="space-y-4">
      <p v-if="errorMessage" class="error" role="alert">
        {{ errorMessage }}
      </p>
      <p v-if="!errorMessage && !submissions.length" class="text-center text-slate-500 py-6">
        No submissions yet.
      </p>
      <article
        v-for="submission in submissions"
        :key="submission.id"
        class="border border-slate-200 rounded-lg p-4 space-y-3"
      >
        <div class="flex flex-wrap justify-between items-center gap-3">
          <h3 class="font-semibold">
            {{ submission.teamName }}
          </h3>

          <span class="badge badge-blue">
            {{ getReviewStatus(submission.teamId) }}
          </span>
        </div>
        <p class="text-sm text-slate-600">
          <span class="font-medium">Tech Stack:</span>
          {{ submission.techStack }}
        </p>
        <details class="text-sm">
          <summary class="text-indigo-600 font-medium cursor-pointer">View Project Details</summary>
          <div class="mt-3 space-y-3 border-t border-slate-200 pt-3">
            <div>
              <h4 class="font-medium mb-1">Project Description</h4>
              <p class="text-slate-600">
                {{ submission.description }}
              </p>
            </div>
            <p v-if="submission.gitHubUrl">
              <span class="font-medium">GitHub:</span>
              <span class="text-indigo-600 break-all">
                {{ submission.gitHubUrl }}
              </span>
            </p>
            <p v-if="submission.demoUrl">
              <span class="font-medium">Demo:</span>
              <span class="text-indigo-600 break-all">
                {{ submission.demoUrl }}
              </span>
            </p>
          </div>
        </details>
      </article>
    </div>
  </section>
</template>
