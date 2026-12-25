import api from './api'

import type { TaskRequest, TaskResponse, TaskStatusRequest } from '@/types/task'

export async function createTask(teamId: number, request: TaskRequest) {
  const response = await api.post<TaskResponse>(`/teams/${teamId}/tasks`, request)

  return response.data
}

export async function getTeamTasks(teamId: number) {
  const response = await api.get<TaskResponse[]>(`/teams/${teamId}/tasks`)

  return response.data
}

export async function updateTask(taskId: number, request: TaskRequest) {
  const response = await api.put<TaskResponse>(`/tasks/${taskId}`, request)

  return response.data
}

export async function updateTaskStatus(taskId: number, request: TaskStatusRequest) {
  const response = await api.patch<TaskResponse>(`/tasks/${taskId}/status`, request)

  return response.data
}

export async function deleteTask(taskId: number) {
  await api.delete(`/tasks/${taskId}`)
}
