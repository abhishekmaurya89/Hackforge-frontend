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
  <section class="space-y-6">
    <div class="flex items-center gap-3">
      <h1 class="page-title">Assigned Hackathons</h1>
      <span v-if="!loading && !errorMessage" class="badge badge-grey">
        {{ hackathons.length }}
      </span>
    </div>
    <p v-if="loading" class="text-center text-slate-500">Loading hackathons...</p>
    <p v-else-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <div v-else-if="!hackathons.length" class="card text-center py-10">
      <p class="text-slate-500">No hackathons assigned yet.</p>
    </div>
    <div v-else class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <HackathonCard
        v-for="hackathon in hackathons"
        :key="hackathon.id"
        :hackathon="hackathon"
        @view-details="vieSubmissions"
      />
    </div>
  </section>
</template>
