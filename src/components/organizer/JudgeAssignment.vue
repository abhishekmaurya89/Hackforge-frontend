<script setup lang="ts">
import { computed, ref } from 'vue'
import { getJudge } from '@/services/hackathonService'
import type { JudgeOption } from '@/types/hackathon'
const props = defineProps<{ disabled?: boolean; readonly?: boolean }>()
const selected = defineModel<JudgeOption[]>({ required: true })
const email = ref('')
const match = ref<JudgeOption | null>(null)
const searching = ref(false)
const message = ref('')
const alreadyAssigned = computed(() => selected.value.some((judge) => judge.id === match.value?.id))
function clearResult() {
  match.value = null
  message.value = ''
}
async function search() {
  const address = email.value.trim()
  if (!address || searching.value || props.disabled || props.readonly) return
  clearResult()
  searching.value = true
  try {
    const judge = await getJudge(address)
    if (email.value.trim() !== address) return
    match.value = judge
    if (!judge) message.value = 'No registered judge found for this email.'
  } catch {
    if (email.value.trim() === address)
      message.value = 'Could not search for a judge. Please try again.'
  } finally {
    searching.value = false
  }
}
function addJudge() {
  if (!match.value || alreadyAssigned.value || props.disabled || props.readonly) return
  selected.value = [...selected.value, match.value]
  email.value = ''
  clearResult()
}
function removeJudge(id: number) {
  selected.value = selected.value.filter((judge) => judge.id !== id)
}
</script>
<template>
  <section class="card">
    <div v-if="!readonly" class="mb-5 border-b border-slate-200 pb-5">
      <h2 class="section-title">Assign Judge</h2>
      <form class="flex flex-col sm:flex-row sm:items-end gap-3" @submit.prevent="search">
        <div class="flex-1">
          <label for="judgeEmail" class="label"> Registered Judge Email </label>
          <input
            class="input"
            v-model="email"
            type="email"
            placeholder="judge@example.com"
            required
            :disabled="disabled"
            @input="clearResult"
          />
        </div>
        <button
          type="submit"
          class="btn-primary"
          :disabled="disabled || searching || !email.trim()"
        >
          {{ searching ? 'Searching...' : 'Search' }}
        </button>
      </form>
      <div aria-live="polite">
        <p v-if="message" class="error mt-3">
          {{ message }}
        </p>
        <div
          v-else-if="match"
          class="flex flex-wrap justify-between items-center gap-3 bg-indigo-50 rounded-lg p-3 mt-4"
        >
          <p class="font-medium">
            {{ match.name }}
            <span class="text-xs text-slate-500"> #{{ match.id }} </span>
          </p>
          <span v-if="alreadyAssigned" class="badge badge-green"> Already Assigned </span>
          <button v-else type="button" class="btn-primary" :disabled="disabled" @click="addJudge">
            Add Judge
          </button>
        </div>
      </div>
    </div>
    <div class="flex items-center gap-3">
      <h2 class="text-lg font-semibold">Assigned Judges</h2>
      <span class="badge badge-blue">
        {{ selected.length }}
      </span>
    </div>
    <ol v-if="selected.length" class="mt-3 divide-y divide-slate-200">
      <li v-for="(judge, index) in selected" :key="judge.id" class="flex items-center gap-3 py-3">
        <span class="badge badge-grey">
          {{ index + 1 }}
        </span>
        <p class="text-sm font-medium">
          {{ judge.name }}
          <span class="text-xs text-slate-500"> #{{ judge.id }} </span>
        </p>
        <button
          v-if="!readonly"
          type="button"
          class="ml-auto text-sm text-red-600 hover:underline cursor-pointer disabled:opacity-50"
          :disabled="disabled"
          :aria-label="`Remove ${judge.name} #${judge.id}`"
          @click="removeJudge(judge.id)"
        >
          Remove
        </button>
      </li>
    </ol>
    <p v-else class="text-sm text-slate-500 mt-3">
      No judges assigned.
      <span v-if="!readonly">You can add them later.</span>
    </p>
  </section>
</template>
