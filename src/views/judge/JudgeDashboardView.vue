<script setup lang="ts">
import HackathonCard from '@/components/common/HackathonCard.vue'
import { getAssignedHackathons } from '@/services/hackathonService'
import type { HackathonResponse } from '@/types/hackathon'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const hackathons = ref<HackathonResponse[]>([])
const loading = ref(true)
const errorMessage = ref('')
async function loadHackathons() {
  try {
    hackathons.value = [await getAssignedHackathons()]
  } catch {
    errorMessage.value = 'Failed to load'
  } finally {
    loading.value = false
  }
}
function vieSubmissions(hackathon: HackathonResponse) {
  router.push(`/judge/hackathons/${hackathon.id}/submissions`)
}
onMounted(loadHackathons)
</script>
<template>
  <div>
    <h1>Assigned hackathon</h1>
    <p v-if="loading">Loading hackathon...</p>
    <p v-else-if="errorMessage">{{ errorMessage }}</p>
    <p v-else-if="!hackathons.length">No hackathon assigned</p>
    <div v-else>
      <HackathonCard
        v-for="hackathon in hackathons"
        :key="hackathon.id"
        :hackathon="hackathon"
        @view-details="vieSubmissions"
      />
    </div>
  </div>
</template>
