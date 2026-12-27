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
  <form class="space-y-4 border-b border-slate-200 pb-5" @submit.prevent="handleSubmit">
    <h3 class="section-title">
      {{ task ? 'Edit Task' : 'Create Task' }}
    </h3>
    <div class="grid sm:grid-cols-2 gap-4">
      <div>
        <label for="title" class="label">Task Title</label>
        <input
          id="title"
          class="input"
          v-model.trim="form.title"
          placeholder="Enter task title"
          maxlength="255"
          required
        />
      </div>
      <div>
        <label for="priority" class="label">Priority</label>
        <select id="priority" class="input" v-model="form.priority">
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
      </div>
      <div>
        <label for="assignee" class="label">Assign To</label>
        <select id="assignee" class="input" v-model="form.assignedToId">
          <option :value="0" disabled>Select member</option>
          <option v-for="member in team.members" :key="member.id" :value="member.id">
            {{ member.name }}
          </option>
        </select>
      </div>
      <div>
        <label for="dueDate" class="label">Due Date</label>
        <input
          id="dueDate"
          class="input"
          type="datetime-local"
          v-model="form.dueDate"
          :min="hackathon.startDate"
          :max="hackathon.endDate"
          required
        />
      </div>
    </div>
    <div>
      <label for="description" class="label">Description</label>
      <textarea
        id="description"
        class="input"
        v-model.trim="form.description"
        placeholder="Enter task description"
        maxlength="255"
        rows="3"
      ></textarea>
    </div>
    <p v-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <div class="flex justify-end gap-3">
      <button type="button" class="btn-secondary" @click="emit('cancel')">Cancel</button>
      <button type="submit" class="btn-primary" :disabled="loading || !form.assignedToId">
        {{ task ? 'Update Task' : 'Create Task' }}
      </button>
    </div>
  </form>
</template>
