import api from './api'
import type { LeaderboardResponse } from '@/types/leaderboard'

export async function getLeaderboard(hackathonId: number) {
  const url = `/hackathons/${hackathonId}/leaderboard`

  const response = await api.get<LeaderboardResponse[]>(`${url}/preview`)

  return response.data
}

export async function publishResults(hackathonId: number) {
  await api.post(`/hackathons/${hackathonId}/publish-results`)
}
