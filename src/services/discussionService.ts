import api from './api'

import type { CommentRequest, CommentView } from '@/types/discussion'

export async function addComment(teamId: number, request: CommentRequest) {
  const response = await api.post<CommentView>(`/teams/${teamId}/comments`, request)

  return response.data
}

export async function getComments(teamId: number, taskId?: number) {
  const response = await api.get<CommentView[]>(`/teams/${teamId}/comments`, { params: { taskId } })

  return response.data
}

export async function getMyMentions(teamId: number) {
  const response = await api.get<CommentView[]>(`/teams/${teamId}/comments/mentions`)

  return response.data
}

export async function deleteComment(commentId: number) {
  await api.delete(`/comments/${commentId}`)
}
