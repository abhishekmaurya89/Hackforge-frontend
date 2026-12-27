<script setup lang="ts">
import CreateTeam from '@/components/team/CreateTeam.vue'
import Leaderboard from '@/components/common/Leaderboard.vue'
import JoinTeam from '@/components/team/JoinTeam.vue'
import { getHackathonsById } from '@/services/hackathonService'
import { getMyeam } from '@/services/teamService'
import type { HackathonResponse } from '@/types/hackathon'
import type { TeamResponse } from '@/types/team'
import { isAxiosError } from 'axios'
import { computed, ref, watch } from 'vue'
import { useEventClock } from '@/composables/useEventClock'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const hackathon = ref<HackathonResponse | null>(null)
const now = useEventClock()
const registrationOpen = computed(() => hackathon.value?.registrationOpen &&
  now.value < Date.parse(hackathon.value.registrationDeadline))
const myTeam = ref<TeamResponse | null>(null)
const loading = ref(false)
const errorMessage = ref('')
const teamAction = ref<'create' | 'join' | null>(null)
async function fetchMyTeam(hackathonId: number) {
  try {
    return await getMyeam(hackathonId)
  } catch (error) {
    if (isAxiosError(error) && error.response?.status == 404) {
      return null
    }
    throw error
  }
}

async function loadDetails() {
  const hackathonId = Number(route.params.id)
  loading.value = true
  errorMessage.value = ''
  teamAction.value = null
  hackathon.value = null
  myTeam.value = null
  try {
    const [event, team] = await Promise.all([
      getHackathonsById(hackathonId),
      fetchMyTeam(hackathonId),
    ])
    hackathon.value = event
    myTeam.value = team
  } catch {
    errorMessage.value = 'Failed to load hackathon'
  } finally {
    loading.value = false
  }
}

function hadleTeamSuccess(team: TeamResponse) {
  myTeam.value = team
  teamAction.value = null
}

function formatDate(date: string) {
  return new Date(date).toLocaleString()
}

watch(() => route.params.id, loadDetails, {
  immediate: true,
})
</script>
<template>
  <div class="space-y-6">
    <RouterLink to="/participant" class="text-sm text-indigo-600 hover:underline"
      >Back to Hackathons
    </RouterLink>

    <p v-if="loading" class="text-slate-500">Loading hackathon...</p>

    <p v-else-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <div v-else-if="hackathon" class="space-y-6">
      <div class="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 class="page-title">{{ hackathon.title }}</h1>

          <p class="text-indigo-600 mt-1">
            {{ hackathon.theme }}
          </p>
        </div>
        <span
          class="text-sm font-medium px-3 py-1 rounded-full"
          :class="
            registrationOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          "
        >
          {{ registrationOpen ? 'Registration Open' : 'Registration Closed' }}
        </span>
      </div>
      <div class="grid lg:grid-cols-3 gap-6 items-start">
        <div class="card lg:col-span-2 space-y-6">
          <section>
            <h2 class="section-title">About Hackathon</h2>
            <p class="text-slate-600">
              {{ hackathon.description }}
            </p>
          </section>
          <section>
            <h2 class="section-title">Problem Statement</h2>
            <p class="text-slate-600">
              {{ hackathon.problemStatement }}
            </p>
          </section>
          <section>
            <h2 class="section-title">Expected Outcome</h2>
            <p class="text-slate-600">
              {{ hackathon.expectedOutcome }}
            </p>
          </section>
        </div>
        <div class="space-y-6">
          <!-- Event Details -->
          <section class="card space-y-3 text-sm">
            <h2 class="section-title">Event Details</h2>
            <div>
              <p class="text-slate-500">Maximum Team Size</p>
              <p class="font-medium">{{ hackathon.maxTeamSize }} Members</p>
            </div>
            <div>
              <p class="text-slate-500">Registration Deadline</p>
              <p class="font-medium">
                {{ formatDate(hackathon.registrationDeadline) }}
              </p>
            </div>
            <div>
              <p class="text-slate-500">Start Date</p>
              <p class="font-medium">
                {{ formatDate(hackathon.startDate) }}
              </p>
            </div>
            <div>
              <p class="text-slate-500">End Date</p>
              <p class="font-medium">
                {{ formatDate(hackathon.endDate) }}
              </p>
            </div>
          </section>
          <section v-if="myTeam" class="card space-y-3">
            <h2 class="section-title">My Team</h2>
            <h3 class="font-semibold text-indigo-600">
              {{ myTeam.name }}
            </h3>
            <p class="text-sm text-slate-500">
              Members: {{ myTeam.members.length }} / {{ hackathon.maxTeamSize }}
            </p>
            <p v-if="myTeam.inviteCode" class="text-sm">
              Invite Code:
              <span class="font-semibold">
                {{ myTeam.inviteCode }}
              </span>
            </p>
            <ul class="space-y-2 text-sm">
              <li v-for="member in myTeam.members" :key="member.id">
                {{ member.name }}
                <span v-if="member.id === myTeam.leaderId" class="text-xs text-indigo-600">
                  (Leader)
                </span>
              </li>
            </ul>
            <RouterLink
              :to="`/participant/hackathons/${hackathon.id}/workspace`"
              class="btn-primary block text-center"
            >
              Open Team Workspace
            </RouterLink>
          </section>
          <section v-else-if="registrationOpen" class="card space-y-4">
            <h2 class="section-title">Participate in Hackathon</h2>
            <div v-if="!teamAction" class="space-y-3">
              <button class="btn-primary w-full" @click="teamAction = 'create'">Create Team</button>
              <button class="btn-secondary w-full" @click="teamAction = 'join'">Join Team</button>
            </div>
            <CreateTeam
              v-if="teamAction === 'create'"
              :hackathon-id="hackathon.id"
              @created="hadleTeamSuccess"
            />
            <JoinTeam
              v-if="teamAction === 'join'"
              :hackathon-id="hackathon.id"
              @joined="hadleTeamSuccess"
            />
            <button v-if="teamAction" class="btn-secondary w-full" @click="teamAction = null">
              Cancel
            </button>
          </section>
          <p v-else class="card text-sm text-slate-500">Registration is closed.</p>
        </div>
      </div>
      <Leaderboard v-if="hackathon.resultPublished" :hackathon-id="hackathon.id" />
    </div>
  </div>
</template>
