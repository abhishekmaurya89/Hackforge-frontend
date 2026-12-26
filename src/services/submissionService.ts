import type { SubmissionRequest, SubmissionRespose } from '@/types/submssion'
import api from './api'

export async function createSubmission(teamId: number, request: SubmissionRequest) {
  const response = await api.post<SubmissionRespose>(`/teams/${teamId}/submission`, request)
  return response.data
}

export async function getSubmission(teamId: number) {
  const response = await api.get<SubmissionRespose>(`/teams/${teamId}/submission`)
  return response.data
}
export async function updateSubmission(submissionId: number, request: SubmissionRequest) {
  const response = await api.put<SubmissionRespose>(`/submissions/${submissionId}`, request)
  return response.data
}
