<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore'
import type { TeamResponse } from '@/types/team'
const authStore = useAuthStore()
defineProps<{
  team: TeamResponse
}>()
</script>
<template>
  <section class="card">
    <h2 class="section-title">Team Members</h2>
    <p class="text-sm text-slate-500 mb-4">Total Members: {{ team.members.length }}</p>
    <table class="data-table">
      <thead>
        <tr>
          <th>Sr No.</th>
          <th>Name</th>
          <th>Role</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(member, index) in team.members" :key="member.id">
          <td>{{ index + 1 }}</td>
          <td class="font-medium">
            {{ member.name }}
            <span class="text-indigo-600 text-xs" v-if="member.id === authStore.user?.userId">
              (You)
            </span>
          </td>
          <td>
            <span v-if="member.id == team.leaderId" class="badge bg-indigo-100 text-indigo-700"
              >'Leader'</span
            >
            <span v-else class="badge bg-indigo-100 text-slate-600">'Member'</span>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
