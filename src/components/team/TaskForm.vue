<script setup lang="ts">
import { reactive, ref } from 'vue'

import { createTask, updateTask } from '@/services/taskService'
import type { TaskRequest, TaskResponse } from '@/types/task'
import type { TeamResponse } from '@/types/team'
import type { HackathonResponse } from '@/types/hackathon'

const props = defineProps<{
  team: TeamResponse
  hackathon: HackathonResponse
  task?: TaskResponse | null
}>()
const emit = defineEmits<{ saved: [task: TaskResponse]; cancel: [] }>()
const loading = ref(false)
const errorMessage = ref('')
const form = reactive<TaskRequest>({
  title: props.task?.title ?? '',
  description: props.task?.description ?? '',
  priority: props.task?.priority ?? 'MEDIUM',
  dueDate: props.task?.dueDate ?? '',
  assignedToId: props.task?.assignedToId ?? 0,
})

async function handleSubmit() {
  errorMessage.value = ''
  if (!form.title || !form.assignedToId) {
    errorMessage.value = 'Enter a title and select a team member'
    return
  }
  loading.value = true
  try {
    const task = props.task
      ? await updateTask(props.task.id, form)
      : await createTask(props.team.id, form)
    emit('saved', task)
  } catch {
    errorMessage.value = 'Failed to save task'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <h3>{{ task ? 'Edit Task' : 'Create Task' }}</h3>

    <div>
      <label for="title">Title</label>

      <input id="title" v-model.trim="form.title" maxlength="255" required />
    </div>

    <div>
      <label for="description">Description</label>

      <textarea
        id="description"
        v-model.trim="form.description"
        maxlength="255"
        rows="3"
      ></textarea>
    </div>

    <div>
      <label for="priority">Priority</label>

      <select id="priority" v-model="form.priority">
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
      </select>
    </div>

    <div>
      <label for="assignee">Assign To</label>

      <select id="assignee" v-model="form.assignedToId">
        <option :value="0" disabled>Select member</option>

        <option v-for="member in team.members" :key="member.id" :value="member.id">
          {{ member.name }}
        </option>
      </select>
    </div>

    <div>
      <label for="dueDate">Due Date</label>

      <input
        id="dueDate"
        type="datetime-local"
        v-model="form.dueDate"
        :min="hackathon.startDate"
        :max="hackathon.endDate"
        required
      />
    </div>

    <p v-if="errorMessage" role="alert">
      {{ errorMessage }}
    </p>

    <button type="submit" :disabled="loading">
      {{ task ? 'Update Task' : 'Create Task' }}
    </button>

    <button type="button" @click="emit('cancel')">Cancel</button>
  </form>
</template>
