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

    <button type="button" @click="loadHackathons" :disabled="loading">Refresh</button>

    <p v-if="loading">Loading hackathons...</p>

    <p v-else-if="errorMessage" role="alert">
      {{ errorMessage }}
    </p>

    <div v-else-if="!hackathons.length">
      <p>You haven't joined any hackathons yet.</p>

      <RouterLink :to="{ name: 'participant' }"> Explore Hackathons </RouterLink>
    </div>

    <div v-else>
      <div v-for="hackathon in hackathons" :key="hackathon.id">
        <HackathonCard :hackathon="hackathon" @view-details="viewDetails" />

        <RouterLink
          :to="{
            name: 'team-workspace',
            params: { id: hackathon.id },
          }"
        >
          Open Team Workspace
        </RouterLink>
      </div>
    </div>
  </div>
</template>
