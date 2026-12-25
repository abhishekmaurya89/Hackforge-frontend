export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED'

export interface TaskRequest {
  title: string
  description: string | null
  priority: TaskPriority
  dueDate: string
  assignedToId: number
}

export interface TaskResponse extends TaskRequest {
  id: number
  teamId: number
  status: TaskStatus
  createdById: number
}

export interface TaskStatusRequest {
  status: TaskStatus
}
