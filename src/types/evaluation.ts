export interface EvaluationRequest {
  implementationScore: number
  designScore: number
  impactScore: number
  feedback: string | null
}

export interface EvaluationResponse extends EvaluationRequest {
  id: number
  submissionId: number
  judgeId: number
}
