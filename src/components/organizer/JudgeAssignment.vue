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
const searchInput = ref<HTMLInputElement>()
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
  searchInput.value?.focus()
}

function removeJudge(id: number) {
  selected.value = selected.value.filter((judge) => judge.id !== id)
}
</script>

<template>
  <section class="panel">
    <div v-if="!readonly" class="mb-6 border-b border-slate-200 pb-6">
      <h2 class="text-lg font-semibold">Assign Judge</h2>
      <form class="mt-4 flex items-end gap-2 sm:gap-3" @submit.prevent="search">
        <label class="field min-w-0 flex-1">
          Registered judge email
          <input
            ref="searchInput"
            v-model="email"
            type="email"
            placeholder="judge@example.com"
            autocomplete="off"
            required
            :disabled="disabled"
            @input="clearResult"
          />
        </label>
        <button
          type="submit"
          class="primary-button"
          :disabled="disabled || searching || !email.trim()"
        >
          {{ searching ? 'Searching…' : 'Search' }}
        </button>
      </form>
      <div aria-live="polite">
        <p v-if="message" class="mt-3 text-sm text-rose-700">{{ message }}</p>
        <div
          v-else-if="match"
          class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-indigo-50 p-3"
        >
          <span class="font-medium wrap-anywhere">
            {{ match.name }}
            <span class="ml-1 text-xs font-normal text-slate-600">#{{ match.id }}</span>
          </span>
          <span v-if="alreadyAssigned" class="text-sm font-medium text-indigo-700"
            >Already assigned</span
          >
          <button
            v-else
            type="button"
            class="primary-button"
            :disabled="disabled"
            @click="addJudge"
          >
            Add Judge
          </button>
        </div>
      </div>
    </div>

    <h2 class="flex items-center gap-2 text-lg font-semibold">
      Assigned Judges
      <span class="rounded-full bg-indigo-50 px-2.5 py-0.5 text-sm text-indigo-700">{{
        selected.length
      }}</span>
    </h2>
    <ol v-if="selected.length" class="mt-2 divide-y divide-slate-100">
      <li
        v-for="(judge, index) in selected"
        :key="judge.id"
        class="flex items-center gap-3 py-3 last:pb-0"
      >
        <span
          class="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-sm text-slate-600"
          >{{ index + 1 }}</span
        >
        <span class="min-w-0 font-medium wrap-anywhere">
          {{ judge.name }}
          <span class="ml-1 text-xs font-normal text-slate-500">#{{ judge.id }}</span>
        </span>
        <button
          v-if="!readonly"
          type="button"
          :disabled="disabled"
          class="ml-auto cursor-pointer rounded-md px-2 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
          :aria-label="`Remove ${judge.name} #${judge.id}`"
          @click="removeJudge(judge.id)"
        >
          Remove
        </button>
      </li>
    </ol>
    <p v-else class="mt-2 text-sm text-slate-500">
      No judges assigned.<template v-if="!readonly"> You can add them later.</template>
    </p>
  </section>
</template>
