<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { isAxiosError } from 'axios'
import { getHackathonsById } from '@/services/hackathonService'
import { getMyeam } from '@/services/teamService'
import type { TeamResponse } from '@/types/team'
import type { HackathonResponse } from '@/types/hackathon'
import TeamMembers from '@/components/team/TeamMembers.vue'
import TeamTask from '@/components/team/TeamTask.vue'
import Discussion from '@/components/team/Discussions.vue'
import Mentions from '@/components/team/Mentions.vue'
import TeamSubmission from '@/components/team/TeamSubmission.vue'
const route = useRoute()
type WorkspaceTab = 'overview' | 'members' | 'tasks' | 'discussion' | 'mentions' | 'submission'
const activeTab = ref<WorkspaceTab>('overview')
const team = ref<TeamResponse | null>(null)
const hackathon = ref<HackathonResponse | null>(null)
const loading = ref(false)
const errorMessage = ref('')
async function loadWorkspace() {
  const hackathonId = Number(route.params.id)
  loading.value = true
  errorMessage.value = ''
  team.value = null
  hackathon.value = null
  activeTab.value = 'overview'
  try {
    const [teamData, hackathonData] = await Promise.all([
      getMyeam(hackathonId),
      getHackathonsById(hackathonId),
    ])
    if (hackathonId !== Number(route.params.id)) return
    team.value = teamData
    hackathon.value = hackathonData
  } catch (error) {
    if (hackathonId !== Number(route.params.id)) return
    if (isAxiosError(error) && error.response?.status === 404) {
      errorMessage.value = 'Hackathon or team not found'
    } else {
      errorMessage.value = 'Failed to load workspace'
    }
  } finally {
    if (hackathonId === Number(route.params.id)) {
      loading.value = false
    }
  }
}
function formatDate(date: string) {
  return new Date(date).toLocaleString()
}
watch(() => route.params.id, loadWorkspace, {
  immediate: true,
})
</script>
<template>
  <div class="space-y-6">
    <RouterLink to="/participant/my-hackathons" class="text-sm text-indigo-600 hover:underline"
      >Back to My Hackathons
    </RouterLink>
    <p v-if="loading" class="text-slate-500">Loading workspace...</p>
    <p v-else-if="errorMessage" class="error">
      {{ errorMessage }}
    </p>
    <div v-else-if="team && hackathon" class="space-y-6">
      <div>
        <h1 class="page-title">{{ team.name }}</h1>
        <p class="text-slate-500 mt-1">
          {{ hackathon.title }}
        </p>
      </div>
      <nav class="flex flex-wrap border-b border-slate-200">
        <button
          class="tab-btn"
          :disabled="activeTab === 'overview'"
          @click="activeTab = 'overview'"
        >
          Overview
        </button>
        <button class="tab-btn" :disabled="activeTab === 'members'" @click="activeTab = 'members'">
          Members
        </button>
        <button class="tab-btn" :disabled="activeTab === 'tasks'" @click="activeTab = 'tasks'">
          Tasks
        </button>
        <button
          class="tab-btn"
          :disabled="activeTab === 'discussion'"
          @click="activeTab = 'discussion'"
        >
          Discussion
        </button>
        <button
          class="tab-btn"
          :disabled="activeTab === 'mentions'"
          @click="activeTab = 'mentions'"
        >
          My Mentions
        </button>
        <button
          class="tab-btn"
          :disabled="activeTab === 'submission'"
          @click="activeTab = 'submission'"
        >
          Submission
        </button>
      </nav>
      <section v-if="activeTab === 'overview'" class="grid lg:grid-cols-3 gap-6 items-start">
        <div class="card lg:col-span-2 space-y-6">
          <div>
            <h3 class="section-title">Problem Statement</h3>

            <p class="text-slate-600">
              {{ hackathon.problemStatement }}
            </p>
          </div>

          <div>
            <h3 class="section-title">Expected Outcome</h3>
            <p class="text-slate-600">
              {{ hackathon.expectedOutcome }}
            </p>
          </div>
        </div>
        <div class="space-y-6">
          <div class="card space-y-3">
            <h3 class="section-title">Team Overview</h3>
            <p class="text-sm">
              Team Members:
              <span class="font-semibold">
                {{ team.members.length }} / {{ hackathon.maxTeamSize }}
              </span>
            </p>
            <p v-if="team.inviteCode" class="text-sm">
              Invite Code:
              <span class="font-semibold text-indigo-600">
                {{ team.inviteCode }}
              </span>
            </p>
          </div>
          <div class="card space-y-3 text-sm">
            <h3 class="section-title">Important Dates</h3>
            <div>
              <p class="text-slate-500">Start Date</p>
              <p class="font-medium">
                {{ formatDate(hackathon.startDate) }}
              </p>
            </div>
            <div>
              <p class="text-slate-500">Submission Deadline</p>
              <p class="font-medium text-red-600">
                {{ formatDate(hackathon.endDate) }}
              </p>
            </div>
          </div>
        </div>
      </section>
      <TeamMembers v-else-if="activeTab === 'members'" :team="team" />
      <TeamTask
        v-else-if="activeTab === 'tasks'"
        :key="team.id"
        :team="team"
        :hackathon="hackathon"
      />
      <Discussion v-else-if="activeTab === 'discussion'" :team="team" />
      <Mentions v-else-if="activeTab === 'mentions'" :team-id="team.id" />
      <TeamSubmission
        v-else-if="activeTab === 'submission'"
        :team-id="team.id"
        :hackathon="hackathon"
      />
    </div>
  </div>
</template>
