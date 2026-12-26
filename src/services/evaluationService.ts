import type {
  EvaluationProgressResponse,
  EvaluationRequest,
  EvaluationResponse,
} from '@/types/evaluation'
import api from './api'

export async function createEvaluation(submissionId: number, request: EvaluationRequest) {
  const response = await api.post<EvaluationResponse>(
    `submissions/${submissionId}/evaluations`,
    request,
  )
  return response.data
}
export async function getMyEvaluation(submissionId: number) {
  const response = await api.get<EvaluationResponse>(`submissions/${submissionId}/evaluations/me`)
  return response.data
}

export async function updateEvaluation(evaluationId: number, request: EvaluationRequest) {
  const response = await api.post<EvaluationResponse>(`evaluations/${evaluationId}`, request)
  return response.data
}

export async function getEvaluationProgress(hackathonId: number) {
  const response = await api.get<EvaluationProgressResponse[]>(
    `/hackathons/${hackathonId}/evaluation-progress`,
  )

  return response.data
}
