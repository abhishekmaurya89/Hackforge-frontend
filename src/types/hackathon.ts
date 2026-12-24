export interface CreateHackathonRequest {
  title: string
  theme: string
  description?: string
  problemStatement: string
  expectedOutcome: string
  maxTeamSize: number
  registrationDeadline: string
  startDate: string
  endDate: string
  judgeIds?: number[]
}

export interface EventView {
  id: number
  title: string
  judgeIds: number[]
}

export interface JudgeOption {
  id: number
  name: string
}

export interface JudgeAssignmentView {
  id: number
  title: string
  assignedJudges: JudgeOption[]
  resultPublished: boolean
}

export interface JudgeSelection {
  judgeIds: number[]
}

export interface HackathonResponse{
  id:number,
  title: string
  theme: string
  description: string
  problemStatement: string
  expectedOutcome: string
  maxTeamSize: number
  registrationDeadline: string
  startDate: string
  endDate: string
  registrationOpen:boolean,
  resultPublished:boolean
}
