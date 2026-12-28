<script setup lang="ts">
import Leaderboard from '@/components/common/Leaderboard.vue'
import EvaluationForm from '@/components/judge/EvaluationForm.vue'
import { getAllHackathonSubmissions, getHackathonsById } from '@/services/hackathonService'
import type { HackathonResponse } from '@/types/hackathon'
import type { SubmissionRespose } from '@/types/submssion'
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useEventClock } from '@/composables/useEventClock'
const now = useEventClock()
const route = useRoute()
const hackathonId = Number(route.params.id)
const hackathon = ref<HackathonResponse | null>(null)
const submissions = ref<SubmissionRespose[]>([])
const selectedSubmissionId = ref<number | null>(null)
const loading = ref(true)
const errorMessage = ref('')
async function loadSubmissions() {
  selectedSubmissionId.value = null
  loading.value = true
  errorMessage.value = ''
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
  <section class="space-y-6">
    <RouterLink to="/judge" class="text-sm text-indigo-600 hover:underline">
      Back to Dashboard
    </RouterLink>
    <p v-if="loading" class="text-slate-500">Loading submissions...</p>
    <p v-else-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <div v-else-if="hackathon" class="space-y-6">
      <div>
        <h1 class="page-title">{{ hackathon.title }}</h1>
        <p class="text-slate-500 mt-1">Total Submissions: {{ submissions.length }}</p>
      </div>
      <p v-if="hackathon.resultPublished" class="bg-green-50 text-green-700 rounded-lg p-4 text-sm">
        Results have been published. Evaluations are locked.
      </p>
      <p
        v-else-if="now < Date.parse(hackathon.endDate)"
        class="bg-yellow-50 text-yellow-700 rounded-lg p-4 text-sm"
      >
        Evaluation starts after the hackathon ends.
      </p>
      <p v-else class="bg-indigo-50 text-indigo-700 rounded-lg p-4 text-sm">
        Evaluation is open. Review the submissions and assign scores.
      </p>
      <p v-if="!submissions.length" class="card text-center text-slate-500 py-10">
        No submissions yet.
      </p>
      <article v-for="submission in submissions" :key="submission.id" class="card space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-3">
          <h3 class="text-lg font-semibold">
            {{ submission.teamName }}
          </h3>
          <span class="text-xs text-slate-500">
            Submitted: {{ new Date(submission.submitteAt).toLocaleString() }}
          </span>
        </div>
        <div>
          <h4 class="font-medium mb-1">Project Description</h4>
          <p class="text-sm text-slate-600 leading-6">
            {{ submission.description }}
          </p>
        </div>
        <div>
          <h4 class="font-medium mb-1">Tech Stack</h4>
          <p class="text-sm text-slate-600">
            {{ submission.techStack }}
          </p>
        </div>
        <div class="flex flex-wrap gap-4 text-sm">
          <a
            v-if="submission.githubUrl?.startsWith('https://')"
            :href="submission.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-indigo-600 font-medium hover:underline"
          >
            GitHub Repository
          </a>
          <a
            v-if="submission.demoUrl?.startsWith('https://')"
            :href="submission.demoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-indigo-600 font-medium hover:underline"
          >
            Live Demo
          </a>
        </div>
        <div
          v-if="!hackathon.resultPublished && now >= Date.parse(hackathon.endDate)"
          class="border-t border-slate-200 pt-4 space-y-4"
        >
          <div class="flex justify-end">
            <button
              :class="selectedSubmissionId === submission.id ? 'btn-secondary' : 'btn-primary'"
              @click="toggleEvaluation(submission.id)"
            >
              {{ selectedSubmissionId === submission.id ? 'Close' : 'Evaluate' }}
            </button>
          </div>
          <EvaluationForm
            v-if="selectedSubmissionId === submission.id"
            :submission-id="submission.id"
            @locked="loadSubmissions"
          />
        </div>
      </article>
      <Leaderboard v-if="hackathon.resultPublished" :hackathon-id="hackathon.id" />
    </div>
  </section>
</template>
