<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore'
import type { TeamResponse } from '@/types/team'

const authStore = useAuthStore()

defineProps<{
  team: TeamResponse
}>()
</script>

<template>
  <section>
    <h2>Team Members</h2>

    <p>Total Members: {{ team.members.length }}</p>

    <table>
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

          <td>
            {{ member.name }}

            <span v-if="member.id === authStore.user?.userId"> (You) </span>
          </td>

          <td>
            {{ member.id === team.leaderId ? 'Leader' : 'Member' }}
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
