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
const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'members', label: 'Members' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'discussion', label: 'Discussion' },
  { id: 'mentions', label: 'My Mentions' },
  { id: 'submission', label: 'Submission' },
] as const
const copied = ref(false)
async function copyInviteCode() {
  const code = team.value?.inviteCode
  if (!code) return
  try {
    await navigator.clipboard.writeText(code)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    window.prompt('Copy your invite code', code)
  }
}
function formatDate(date: string) {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}
watch(() => route.params.id, loadWorkspace, {
  immediate: true,
})
</script>
<template>
  <div class="space-y-6 font-sans">
    <RouterLink
      to="/participant/my-hackathons"
      class="text-sm font-medium text-slate-500 hover:text-indigo-600"
    >
      Back to My Hackathons
    </RouterLink>
    <p v-if="loading" class="text-slate-500">Loading workspace...</p>
    <p v-else-if="errorMessage" class="error">
      {{ errorMessage }}
    </p>
    <div v-else-if="team && hackathon" class="space-y-6">
      <div class="bg-slate-900 text-white rounded-xl p-6">
        <div class="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p class="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              Team Workspace
            </p>
            <h1 class="text-3xl font-bold mt-2">
              {{ team.name }}
            </h1>
            <p class="text-slate-300 mt-1">
              {{ hackathon.title }}
            </p>
          </div>
          <div class="flex items-center gap-5">
            <div>
              <p class="text-sm text-slate-400">Team Members</p>
              <p class="text-xl font-semibold">
                {{ team.members.length }} / {{ hackathon.maxTeamSize }}
              </p>
            </div>
            <button v-if="team.inviteCode" class="btn-primary" @click="copyInviteCode">
              {{ copied ? 'Copied!' : 'Copy Invite Code' }}
            </button>
          </div>
        </div>
      </div>
      <nav class="flex gap-5 overflow-x-auto border-b border-slate-200">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="px-2 py-3 text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer"
          :class="
            activeTab === tab.id
              ? 'text-indigo-600 border-indigo-600'
              : 'text-slate-500 border-transparent hover:text-indigo-600'
          "
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </nav>
      <section v-if="activeTab === 'overview'" class="grid lg:grid-cols-3 gap-6">
        <div class="card lg:col-span-2 space-y-6">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">Problem Statement</h2>
            <p class="text-slate-600 mt-2 leading-7">
              {{ hackathon.problemStatement }}
            </p>
          </div>
          <div class="border-t border-slate-200 pt-5">
            <h2 class="text-lg font-semibold text-slate-900">Expected Outcome</h2>
            <p class="text-slate-600 mt-2 leading-7">
              {{ hackathon.expectedOutcome }}
            </p>
          </div>
        </div>
        <div class="card space-y-5">
          <h2 class="text-lg font-semibold text-slate-900">Important Dates</h2>
          <div>
            <p class="text-sm text-slate-500">Start Date</p>
            <p class="font-semibold mt-1">
              {{ formatDate(hackathon.startDate) }}
            </p>
          </div>
          <div class="border-t border-slate-200 pt-4">
            <p class="text-sm text-slate-500">Submission Deadline</p>
            <p class="font-semibold text-indigo-600 mt-1">
              {{ formatDate(hackathon.endDate) }}
            </p>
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
