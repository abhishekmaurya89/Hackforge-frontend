import api from './api'
import type { LeaderboardResponse } from '@/types/leaderboard'

export async function getLeaderboard(hackathonId: number, preview = false) {
  const url = `/hackathons/${hackathonId}/leaderboard`

  const response = await api.get<{ rankings: LeaderboardResponse[] }>(
    preview ? `${url}/preview` : url,
  )

  return response.data.rankings
}

export async function publishResults(hackathonId: number) {
  await api.post(`/hackathons/${hackathonId}/publish-results`)
}
