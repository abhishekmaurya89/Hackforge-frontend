<script setup lang="ts">
import { getMyEvaluation, saveEvaluation } from '@/services/evaluationService'
import { isAxiosError } from 'axios'
import type { EvaluationRequest } from '@/types/evaluation'
import { computed, onMounted, reactive, ref } from 'vue'

const props = defineProps<{ submissionId: number }>()
const emit = defineEmits<{ locked: [] }>()
const evaluationId = ref<number | null>(null)
const loading = ref(true)
const saving = ref(false)
const loadError = ref('')
const message = ref('')
const form = reactive<EvaluationRequest>({
  implementationScore: 0,
  designScore: 0,
  impactScore: 0,
  feedback: '',
})

const totalScore = computed(() => {
  return Number(form.designScore) + Number(form.impactScore) + Number(form.implementationScore)
})

async function loadEvaluation() {
  try {
    const evaluation = await getMyEvaluation(props.submissionId)
    if (evaluation) {
      evaluationId.value = evaluation.id
      form.implementationScore = evaluation.implementationScore
      form.designScore = evaluation.designScore
      form.impactScore = evaluation.impactScore
      form.feedback = evaluation.feedback
    }
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 404) {
      loadError.value = 'Failed to load evaluation'
    }
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  if (saving.value) return
  saving.value = true
  message.value = ''
  try {
    const evaluation = await saveEvaluation(props.submissionId, form)
    evaluationId.value = evaluation.id
    message.value = 'Evaluation saved successfully'
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 403) emit('locked')
    message.value = 'Failed to save evaluation'
  } finally {
    saving.value = false
  }
}
onMounted(loadEvaluation)
</script>
<template>
  <div class="bg-slate-50 rounded-lg p-5 space-y-4">
    <h3 class="text-lg font-semibold">Evaluation</h3>
    <p v-if="loading" class="text-slate-500">Loading evaluation...</p>
    <p v-else-if="loadError" class="error">
      {{ loadError }}
    </p>
    <form v-else class="space-y-4" @submit.prevent="handleSubmit">
      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label for="implementation" class="label"> Implementation (0–10) </label>

          <input
            id="implementation"
            class="input bg-white"
            type="number"
            v-model.number="form.implementationScore"
            min="0"
            max="10"
            required
          />
        </div>
        <div>
          <label for="design" class="label"> Design (0-10) </label>
          <input
            id="design"
            class="input bg-white"
            type="number"
            v-model.number="form.designScore"
            min="0"
            max="10"
            required
          />
        </div>
        <div>
          <label for="impact" class="label"> Impact (0-10) </label>
          <input
            id="impact"
            class="input bg-white"
            type="number"
            v-model.number="form.impactScore"
            min="0"
            max="10"
            required
          />
        </div>
      </div>
      <div class="flex flex-wrap gap-1 justify-between items-center bg-indigo-50 rounded-lg p-4">
        <span class="font-medium text-indigo-700"> Total Score </span>
        <span class="text-xl font-bold text-indigo-700"> {{ totalScore }} / 30 </span>
      </div>
      <div>
        <label for="feedback" class="label"> Feedback (optional) </label>
        <textarea
          id="feedback"
          class="input bg-white"
          v-model.trim="form.feedback"
          maxlength="2000"
          placeholder="Share your feedback about the project"
          rows="4"
        ></textarea>
      </div>
      <p v-if="message" class="text-sm font-medium" role="status">
        {{ message }}
      </p>
      <div class="flex justify-end">
        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? 'Saving...' : evaluationId ? 'Update Evaluation' : 'Submit Evaluation' }}
        </button>
      </div>
    </form>
  </div>
</template>
