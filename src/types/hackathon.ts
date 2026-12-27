// The same fields appear in both the create and edit forms.
export interface HackathonDetails {
  title: string
  theme: string
  description?: string
  problemStatement: string
  expectedOutcome: string
  maxTeamSize: number
  registrationDeadline: string
  startDate: string
  endDate: string
}

export interface CreateHackathonRequest extends HackathonDetails {
  judgeIds?: number[]
}

export interface HackathonResponse extends HackathonDetails {
  id: number
  registrationOpen: boolean
  resultPublished: boolean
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
