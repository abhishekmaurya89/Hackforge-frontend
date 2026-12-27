import type {
  EvaluationProgressResponse,
  EvaluationRequest,
  EvaluationResponse,
} from '@/types/evaluation'
import api from './api'

export async function saveEvaluation(submissionId: number, request: EvaluationRequest) {
  const response = await api.put<EvaluationResponse>(
    `/submissions/${submissionId}/evaluation`,
    request,
  )
  return response.data
}
export async function getMyEvaluation(submissionId: number) {
  const response = await api.get<EvaluationResponse>(`/submissions/${submissionId}/evaluation`)
  return response.data
}

export async function getEvaluationProgress(hackathonId: number) {
  const response = await api.get<EvaluationProgressResponse[]>(
    `/hackathons/${hackathonId}/evaluation-progress`,
  )

  return response.data
}
