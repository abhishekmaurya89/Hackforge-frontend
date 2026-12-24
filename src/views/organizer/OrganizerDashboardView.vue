<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Button, Column, DataTable } from 'primevue'
import type { EventView } from '@/types/hackathon'
import { getMyHackathons } from '@/services/hackathonService'

const hackathons = ref<EventView[]>([])
const loading = ref(false)
const errorMessage = ref('')

async function loadHackathon() {
  loading.value = true
  errorMessage.value = ''
  try {
    hackathons.value = await getMyHackathons()
  } catch {
    errorMessage.value = 'Failed to load hackathons'
  } finally {
    loading.value = false
  }
}
onMounted(loadHackathon)
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1>Organizer Dashboard</h1>
      <RouterLink  :to="{ name: 'create-hackathon' }"
        >Create hackathon</RouterLink
      >
    </div>
    <div class="panel">
      <div class="mb-5 flex items-center justify-between gap-3">
        <h2 class="text-lg font-semibold">My Hackathons</h2>
        <Button
          class="secondary-button"
          label="Refresh"
          :loading="loading"
          @click="loadHackathon"
        />
      </div>
      <p v-if="errorMessage" role="alert" class="text-rose-700">{{ errorMessage }}</p>
      <p v-else-if="loading" role="status">Loading hackathons…</p>
      <DataTable
        v-else
        :value="hackathons"
        data-key="id"
        table-class="w-full text-left text-sm [&_tr]:border-b [&_tr]:border-slate-100 [&_th]:pb-3 [&_th]:text-slate-600 [&_td]:py-4 [&_td]:pr-3 [&_td]:wrap-anywhere"
      >
        <Column field="id" header="ID" />
        <Column field="title" header="Hackathon Name" />
        <Column header="Assigned Judges">
          <template #body="{ data }">
            {{ data.judgeIds.length }}
          </template>
        </Column>
        <Column header="Actions">
          <template #body="{ data }">
            <RouterLink
              class="font-semibold text-indigo-700 hover:underline"
              :to="{ name: 'manage-hackathon', params: { id: data.id } }"
              >Manage judges</RouterLink
            >
          </template>
        </Column>
        <template #empty> No hackathon created yet </template>
      </DataTable>
    </div>
  </section>
</template>
