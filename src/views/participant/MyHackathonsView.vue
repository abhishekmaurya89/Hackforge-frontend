<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import HackathonCard from '@/components/common/HackathonCard.vue'
import { getJoinedHackathons } from '@/services/hackathonService'
import type { HackathonResponse } from '@/types/hackathon'
const router = useRouter()
const hackathons = ref<HackathonResponse[]>([])
const loading = ref(false)
const errorMessage = ref('')
async function loadHackathons() {
  loading.value = true
  errorMessage.value = ''
  try {
    hackathons.value = await getJoinedHackathons()
  } catch {
    errorMessage.value = 'Failed to load your hackathons'
  } finally {
    loading.value = false
  }
}
function viewDetails(hackathon: HackathonResponse) {
  router.push({
    name: 'hackathon-details',
    params: { id: hackathon.id },
  })
}

onMounted(loadHackathons)
</script>

<template>
  <div>
    <h1>My Hackathons</h1>
    <p v-if="loading">Loading...</p>
    <p v-else-if="errorMessage" role="alert">
      {{ errorMessage }}
    </p>
    <div v-else-if="!hackathons.length">
      <p>You haven't joined any hackathons yet.</p>
      <RouterLink to="/participant"> Explore Hackathons </RouterLink>
    </div>
    <div v-else>
      <HackathonCard
        v-for="hackathon in hackathons"
        :key="hackathon.id"
        :hackathon="hackathon"
        @view-details="viewDetails"
      />
    </div>
  </div>
</template>
