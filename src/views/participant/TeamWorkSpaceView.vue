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
  <div>
    <RouterLink to="/participant/my-hackathons"> Back to My Hackathons </RouterLink>
    <p v-if="loading">Loading workspace...</p>
    <p v-else-if="errorMessage">{{ errorMessage }}</p>
    <div v-else-if="team && hackathon">
      <h1>{{ team.name }}</h1>
      <h2>{{ hackathon.title }}</h2>
      <nav>
        <button :disabled="activeTab === 'overview'" @click="activeTab = 'overview'">
          Overview
        </button>
        <button :disabled="activeTab === 'members'" @click="activeTab = 'members'">Members</button>
        <button :disabled="activeTab === 'tasks'" @click="activeTab = 'tasks'">Tasks</button>
        <button :disabled="activeTab === 'discussion'" @click="activeTab = 'discussion'">
          Discussion
        </button>
        <button :disabled="activeTab === 'mentions'" @click="activeTab = 'mentions'">
          My Mentions
        </button>
        <button :disabled="activeTab === 'submission'" @click="activeTab = 'submission'">
          Submission
        </button>
      </nav>
      <hr />
      <section v-if="activeTab === 'overview'">
        <h3>Team Overview</h3>
        <p>
          Team Members:
          {{ team.members.length }} / {{ hackathon.maxTeamSize }}
        </p>
        <p v-if="team.inviteCode">Invite Code: {{ team.inviteCode }}</p>
        <h3>Problem Statement</h3>
        <p>{{ hackathon.problemStatement }}</p>
        <h3>Expected Outcome</h3>
        <p>{{ hackathon.expectedOutcome }}</p>
        <h3>Important Dates</h3>
        <p>Start Date: {{ formatDate(hackathon.startDate) }}</p>
        <p>Submission Deadline: {{ formatDate(hackathon.endDate) }}</p>
      </section>
      <TeamMembers v-else-if="activeTab === 'members'" :team="team" />
      <TeamTasks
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
