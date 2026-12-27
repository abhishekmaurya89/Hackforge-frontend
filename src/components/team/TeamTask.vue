<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import TaskForm from '@/components/team/TaskForm.vue'
import { useAuthStore } from '@/stores/authStore'
import { getTeamTasks, updateTaskStatus, deleteTask } from '@/services/taskService'
import type { TaskResponse, TaskStatus } from '@/types/task'
import type { TeamResponse } from '@/types/team'
import Discussion from './Discussions.vue'
import type { HackathonResponse } from '@/types/hackathon'
const props = defineProps<{
  team: TeamResponse
  hackathon: HackathonResponse
}>()
const discussionTaskId = ref<number | null>(null)
const authStore = useAuthStore()
const tasks = ref<TaskResponse[]>([])
const selectedTask = ref<TaskResponse | null>(null)
const showForm = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const priorityFilter = ref('')
const statusFilter = ref('')
const statuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'COMPLETED']
const isLeader = computed(() => props.team.leaderId === authStore.user?.userId)
const filteredTasks = computed(() =>
  tasks.value.filter(
    (task) =>
      (!priorityFilter.value || task.priority === priorityFilter.value) &&
      (!statusFilter.value || task.status === statusFilter.value),
  ),
)
async function loadTasks() {
  loading.value = true
  errorMessage.value = ''
  try {
    tasks.value = await getTeamTasks(props.team.id)
  } catch {
    errorMessage.value = 'Failed to load tasks'
  } finally {
    loading.value = false
  }
}

function openForm(task: TaskResponse | null = null) {
  selectedTask.value = task
  showForm.value = true
}
function handleSaved() {
  showForm.value = false
  loadTasks()
}
function toggleDiscussion(taskId: number) {
  discussionTaskId.value = discussionTaskId.value === taskId ? null : taskId
}
function getMemberName(userId: number) {
  return props.team.members.find((member) => member.id === userId)?.name
}
async function changeStatus(task: TaskResponse, event: Event) {
  const input = event.target as HTMLSelectElement
  const status = input.value as TaskStatus
  errorMessage.value = ''
  input.disabled = true
  try {
    const updated = await updateTaskStatus(task.id, { status })
    task.status = updated.status
  } catch {
    input.value = task.status
    errorMessage.value = 'Failed to update status'
  } finally {
    input.disabled = false
  }
}
async function handleDelete(taskId: number) {
  if (!confirm('Delete this task?')) return
  errorMessage.value = ''
  try {
    await deleteTask(taskId)
    if (discussionTaskId.value === taskId) discussionTaskId.value = null
    tasks.value = tasks.value.filter((task) => task.id !== taskId)
  } catch {
    errorMessage.value = 'Failed to delete task'
  }
}
onMounted(loadTasks)
</script>
<template>
  <section class="space-y-6">
    <div class="card space-y-5">
      <div class="flex justify-between items-center">
        <h2 class="section-title">Team Tasks</h2>

        <button v-if="isLeader && !showForm" class="btn-primary" @click="openForm()">
          Create Task
        </button>
      </div>
      <TaskForm
        v-if="showForm && isLeader"
        :key="selectedTask?.id ?? 'new'"
        :team="team"
        :hackathon="hackathon"
        :task="selectedTask"
        @saved="handleSaved"
        @cancel="showForm = false"
      />
      <div class="flex flex-col sm:flex-row gap-3">
        <select v-model="priorityFilter" class="input sm:w-44" aria-label="Filter by priority">
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
        <select v-model="statusFilter" class="input sm:w-44" aria-label="Filter by status">
          <option value="">All Statuses</option>

          <option v-for="status in statuses" :key="status" :value="status">
            {{ status.replace('_', ' ') }}
          </option>
        </select>
      </div>
      <p v-if="errorMessage" class="error" role="alert">
        {{ errorMessage }}
      </p>
      <p v-if="loading" class="text-slate-500">Loading tasks...</p>
      <p v-else-if="!filteredTasks.length && !errorMessage" class="text-center text-slate-500 py-6">
        No tasks found.
      </p>
      <div v-else-if="filteredTasks.length" class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Assigned To</th>
              <th>Priority</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Discussion</th>
              <th v-if="isLeader">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="task in filteredTasks" :key="task.id">
              <td>
                <p class="font-semibold">
                  {{ task.title }}
                </p>
                <p class="text-xs text-slate-500 mt-1">
                  {{ task.description }}
                </p>
              </td>
              <td>
                {{ getMemberName(task.assignedToId) }}
              </td>
              <td>
                <span
                  class="badge"
                  :class="{
                    'badge-green': task.priority === 'LOW',
                    'badge-yellow': task.priority === 'MEDIUM',
                    'badge-red': task.priority === 'HIGH',
                  }"
                >
                  {{ task.priority }}
                </span>
              </td>

              <td>
                {{ new Date(task.dueDate).toLocaleString() }}
              </td>
              <td>
                <select
                  v-if="task.assignedToId === authStore.user?.userId"
                  class="input min-w-40 text-sm"
                  :value="task.status"
                  :aria-label="`Status of ${task.title}`"
                  @change="changeStatus(task, $event)"
                >
                  <option v-for="status in statuses" :key="status" :value="status">
                    {{ status.replace('_', ' ') }}
                  </option>
                </select>
                <span
                  v-else
                  class="badge whitespace-nowrap"
                  :class="{
                    'badge-grey': task.status === 'TODO',
                    'badge-blue': task.status === 'IN_PROGRESS',
                    'badge-green': task.status === 'COMPLETED',
                  }"
                >
                  {{ task.status.replace('_', ' ') }}
                </span>
              </td>
              <td>
                <button
                  class="text-indigo-600 font-medium cursor-pointer hover:underline"
                  @click="toggleDiscussion(task.id)"
                >
                  {{ discussionTaskId === task.id ? 'Close' : 'Discuss' }}
                </button>
              </td>
              <td v-if="isLeader">
                <div class="flex gap-3">
                  <button
                    class="text-indigo-600 cursor-pointer hover:underline"
                    @click="openForm(task)"
                  >
                    Edit
                  </button>

                  <button
                    class="text-red-600 cursor-pointer hover:underline"
                    @click="handleDelete(task.id)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <Discussion
      v-if="discussionTaskId !== null"
      :key="discussionTaskId"
      :team="team"
      :task-id="discussionTaskId"
    />
  </section>
</template>
