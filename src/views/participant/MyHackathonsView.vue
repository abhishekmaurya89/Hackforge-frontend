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
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="page-title">My Hackathons</h1>
      <button
        type="button"
        class="btn-secondary disabled:opacity-50"
        @click="loadHackathons"
        :disabled="loading"
      >
        Refresh
      </button>
    </div>
    <p v-if="loading" class="text-center text-slate-500">Loading hackathons...</p>
    <p v-else-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <div v-else-if="!hackathons.length" class="card text-center py-10">
      <p class="text-slate-500 mb-4">You haven't joined any hackathons yet.</p>
      <RouterLink to="/participant" class="btn-primary inline-block">
        Explore Hackathons
      </RouterLink>
    </div>
    <div v-else class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <div v-for="hackathon in hackathons" :key="hackathon.id" class="flex flex-col gap-3">
        <HackathonCard class="flex-1" :hackathon="hackathon" @view-details="viewDetails" />
        <RouterLink
          :to="`/participant/hackathons/${hackathon.id}/workspace`"
          class="btn-secondary text-center"
        >
          Open Team Workspace
        </RouterLink>
      </div>
    </div>
  </div>
</template>
