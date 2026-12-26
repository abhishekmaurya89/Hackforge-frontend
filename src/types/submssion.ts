export interface SubmissionRequest {
  description: string
  techStack: string
  gitHubUrl: string | null
  demoUrl: string | null
}

export interface SubmissionRespose extends SubmissionRequest {
  id: number
  teamId: number
  teamName: string
  submitteAt: string
}
