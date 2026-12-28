<script setup lang="ts">
import HackathonCard from '@/components/common/HackathonCard.vue'
import { getAllHackathons } from '@/services/hackathonService'
import type { HackathonResponse } from '@/types/hackathon'
import { useEventClock } from '@/composables/useEventClock'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const hackathons = ref<HackathonResponse[]>([])
const search = ref('')
const status = ref('All')
const loading = ref(false)
const errorMessage = ref('')
const currentPage = ref(1)
const now = useEventClock()
const pageSize = 6
async function loadHackathons() {
  loading.value = true
  errorMessage.value = ''
  try {
    hackathons.value = await getAllHackathons()
  } catch {
    errorMessage.value = 'Failed to load hackathons'
  } finally {
    loading.value = false
  }
}
const filteredHackathon = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return hackathons.value.filter((hackathon) => {
    const matchesSearch =
      hackathon.title.toLowerCase().includes(keyword) ||
      hackathon.theme.toLowerCase().includes(keyword)
    const registrationStatus =
      hackathon.registrationOpen && now.value < Date.parse(hackathon.registrationDeadline)
        ? 'Open'
        : 'Closed'
    const matchesStatus = status.value === 'All' || status.value === registrationStatus
    return matchesSearch && matchesStatus
  })
})

const totalPages = computed(() => {
  return Math.ceil(filteredHackathon.value.length / pageSize)
})
watch(totalPages, (pages) => {
  currentPage.value = Math.max(1, Math.min(currentPage.value, pages))
})
const paginatedHackathon = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredHackathon.value.slice(start, start + pageSize)
})

watch([search, status, hackathons], () => {
  currentPage.value = 1
})

function viewDetails(hackathon: HackathonResponse) {
  router.push({
    name: 'hackathon-details',
    params: { id: hackathon.id },
  })
}

onMounted(loadHackathons)
</script>

<template>
  <div class="space-y-6">
    <h1 class="page-title">Explore Hackathons</h1>
    <div class="flex flex-col sm:flex-row gap-3">
      <input
        class="input sm:flex-1"
        aria-label="Search hackathons"
        type="text"
        v-model="search"
        placeholder="Search by title or theme"
      />
      <select
        class="input sm:w-48"
        aria-label="Registration status"
        v-model="status"
        name="status"
        id="status"
      >
        <option value="All">All</option>
        <option value="Open">Open</option>
        <option value="Closed">Closed</option>
      </select>
      <button class="btn-secondary disabled:opacity-50" @click="loadHackathons" :disabled="loading">Refresh</button>
    </div>
    <p class="text-center" v-if="loading">Loading...</p>
    <p class="error" v-else-if="errorMessage">{{ errorMessage }}</p>
    <p class="text-center text-slate-500 py-10" v-else-if="!filteredHackathon.length">
      No Hackathon found
    </p>
    <div v-else>
      <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <HackathonCard
          @view-details="viewDetails"
          v-for="hackathon in paginatedHackathon"
          :key="hackathon.id"
          :hackathon="hackathon"
        />
      </div>
      <div v-if="totalPages > 1" class="flex justify-center items-center gap-4 mt-6">
        <button
          class="btn-secondary disabled:opacity-50"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          Previous
        </button>
        <span class="text-sm text-slate-600">{{ currentPage }}/{{ totalPages }}</span>
        <button
          class="btn-secondary disabled:opacity-50"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>
