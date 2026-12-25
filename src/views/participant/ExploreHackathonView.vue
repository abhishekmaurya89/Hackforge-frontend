<script setup lang="ts">
import HackathonCard from '@/components/common/HackathonCard.vue'
import { getAllHackathons } from '@/services/hackathonService'
import type { HackathonResponse } from '@/types/hackathon'
import type { TeamResponse } from '@/types/team'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
const router=useRouter();
const hackathons = ref<HackathonResponse[]>([])
const search = ref('')
const status = ref('All')
const loading = ref(false)
const errorMessage = ref('')
const currentPage = ref(1)
const pageSize = 5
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
    const registrationStatus = hackathon.registrationOpen ? 'Open' : 'Closed'
    const matchesStatus = status.value === 'All' || status.value === registrationStatus
    return matchesSearch && matchesStatus
  })
})

const totalPages = computed(() => {
  return Math.ceil(filteredHackathon.value.length / pageSize)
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
    name:'hackathon-details',
    params:{id:hackathon.id}
  })
}

onMounted(loadHackathons)
</script>

<template>
  <div>
    <h1>Explore Hackathons</h1>
    <input type="text" v-model="search" placeholder="Search by title or theme" />
    <select v-model="status" name="status" id="status">
      <option value="All">All</option>
      <option value="Open">Open</option>
      <option value="Closed">Closed</option>
    </select>
    <button @click="loadHackathons" :disabled="loading">Refresh</button>
    <p v-if="loading">Loading...</p>
    <p v-else-if="errorMessage">{{ errorMessage }}</p>
    <p v-else-if="!filteredHackathon.length">No Hackathon found</p>
    <div v-else>
      <div>
        <HackathonCard
          @view-details="viewDetails"
          v-for="hackathon in paginatedHackathon"
          :key="hackathon.id"
          :hackathon="hackathon"
        />
      </div>
      <button :disabled="currentPage===1" @click="currentPage--">Previous</button>
      <span>{{ currentPage }}/{{ totalPages }}</span>
      <button :disabled="currentPage===totalPages" @click="currentPage++">Next</button>
    </div>
  </div>
</template>
