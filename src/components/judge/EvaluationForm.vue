<script setup lang="ts">
import { createEvaluation, getMyEvaluation, updateEvaluation } from '@/services/evaluationService'
import type { EvaluationRequest } from '@/types/evaluation'
import { computed, onMounted, reactive, ref } from 'vue'

const props = defineProps<{ submissionId: number }>()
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
  return form.designScore + form.impactScore + form.implementationScore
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
  } catch {
    loadError.value = 'Failed to load'
  } finally {
    loading.value = false
  }
}

async function saveEvaluatio() {
  saving.value = true
  message.value = ''
  try {
    if (evaluationId.value) {
      await updateEvaluation(evaluationId.value, form)
    } else {
      const evaluation = await createEvaluation(props.submissionId, form)
      evaluationId.value = evaluation.id
    }
    message.value = 'Evaluation saved successfully'
  } catch {
    message.value = 'Failed to save'
  } finally {
    saving.value = false
  }
}
onMounted(loadEvaluation)
</script>
<template>
  <div>
    <h3>Evaluation</h3>
    <p v-if="loading">Loading evaluation...</p>
    <p v-else-if="loadError">{{ loadError }}</p>
    <form v-else @submit.prevent="saveEvaluatio">
      <div>
        <label for="Implementation">Implementation</label>
        <input type="number" v-model.number="form.implementationScore" min="0" max="10" required />
      </div>
      <div>
        <label for="DesignScore">DesignScore</label>
        <input type="number" v-model.number="form.designScore" min="0" max="10" required />
      </div>
      <div>
        <label for="Impact">Impact</label>
        <input type="number" v-model.number="form.impactScore" min="0" max="10" required />
      </div>
      <p>Total Score: {{ totalScore }}/30</p>
      <div>
        <label for="Feedback">Feedback</label>
        <textarea v-model.trim="form.feedback" rows="4"></textarea>
      </div>
      <p v-if="message">{{ message }}</p>
      <button type="submit" :disabled="saving">
        {{ evaluationId ? 'Update Evaluation' : 'Submit Evalution' }}
      </button>
    </form>
  </div>
</template>
