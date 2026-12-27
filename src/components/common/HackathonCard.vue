<script setup lang="ts">
import type { HackathonResponse } from '@/types/hackathon'
import { computed } from 'vue'
import { useEventClock } from '@/composables/useEventClock'

const props = defineProps<{ hackathon: HackathonResponse }>()
const now = useEventClock()
const registrationOpen = computed(() => props.hackathon.registrationOpen &&
  now.value < Date.parse(props.hackathon.registrationDeadline))
const emit = defineEmits<{ viewDetails: [hackathon: HackathonResponse] }>()
function formatDate(date: string) {
  return new Date(date).toLocaleString()
}
</script>

<template>
  <article class="card flex flex-col gap-4">
    <span
      class="self-start text-xs font-medium px-3 py-1 rounded-full"
      :class="
        registrationOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
      "
    >
      {{ registrationOpen ? 'Registration Open' : 'Registration Closed' }}
    </span>
    <div>
      <h2 class="text-xl font-bold">{{ hackathon.title }}</h2>
      <p class="text-sm text-indigo-600 mt-1">{{ hackathon.theme }}</p>
    </div>
    <p class="text-sm text-slate-600 line-clamp-3">{{ hackathon.description }}</p>
    <div class="mt-auto border-t border-slate-200 pt-4 space-y-2 text-sm">
      <p><span class="font-medium">Team Size:</span> {{ hackathon.maxTeamSize }}</p>
      <p>
        <span class="font-medium">Registration Deadline:</span>
        {{ formatDate(hackathon.registrationDeadline) }}
      </p>
      <p><span class="font-medium">Start Date:</span> {{ formatDate(hackathon.startDate) }}</p>
    </div>
    <button class="btn-primary" @click="emit('viewDetails', hackathon)">View Details</button>
  </article>
</template>
