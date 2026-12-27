import type { SubmissionRequest, SubmissionRespose } from '@/types/submssion'
import api from './api'

export async function saveSubmission(teamId: number, request: SubmissionRequest) {
  const response = await api.put<SubmissionRespose>(`/teams/${teamId}/submission`, request)
  return response.data
}

export async function getSubmission(teamId: number) {
  const response = await api.get<SubmissionRespose>(`/teams/${teamId}/submission`)
  return response.data
}
