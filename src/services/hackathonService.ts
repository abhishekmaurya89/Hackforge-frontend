import type {
  CreateHackathonRequest,
  HackathonDetails,
  EventView,
  HackathonResponse,
  JudgeAssignmentView,
  JudgeOption,
  JudgeSelection,
} from '@/types/hackathon'
import api from './api'
import type { SubmissionRespose } from '@/types/submssion'

export async function createHackathon(request: CreateHackathonRequest) {
  const response = await api.post<EventView>('/hackathons', request)
  return response.data
}

export async function updateHackathonDetails(id: number, details: HackathonDetails) {
  const response = await api.put<HackathonResponse>(`/hackathons/${id}/details`, details)
  return response.data
}

export async function getMyHackathons() {
  const response = await api.get<EventView[]>('/hackathons/mine')
  return response.data
}

export async function getJudge(email: string): Promise<JudgeOption | null> {
  const address = email.trim()
  if (!address) throw new Error('Judge email is required')

  const { data } = await api.get<JudgeOption[]>('/users/judges', {
    params: { email: address },
  })
  return data[0] ?? null
}

export async function getAssignedJudges(hackathonId: number) {
  const { data } = await api.get<JudgeAssignmentView>(`/hackathons/${hackathonId}/judges`)
  return data
}

export async function updateJudges(hackathonId: number, request: JudgeSelection) {
  const response = await api.put<EventView>(`/hackathons/${hackathonId}`, request)
  return response.data
}

export async function getAllHackathons() {
  const response = await api.get<HackathonResponse[]>('/hackathons')
  return response.data
}
export async function getHackathonsById(hackathonId: number) {
  const response = await api.get<HackathonResponse>(`/hackathons/${hackathonId}`)
  return response.data
}

export async function getJoinedHackathons() {
  const response = await api.get<HackathonResponse[]>('/participants/me/hackathons')
  return response.data
}

export async function getAssignedHackathons() {
  const [assigned, events] = await Promise.all([getMyHackathons(), getAllHackathons()])
  const ids = new Set(assigned.map((event) => event.id))
  return events.filter((event) => ids.has(event.id))
}

export async function getAllHackathonSubmissions(hackathonId: number) {
  const response = await api.get<SubmissionRespose[]>(`/hackathons/${hackathonId}/submissions`)
  return response.data
}
