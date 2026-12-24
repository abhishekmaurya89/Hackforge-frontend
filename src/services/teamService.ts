import type { CreateTeamRequest, JoinTeamRequest, TeamResponse } from "@/types/team";
import api from "./api";

export async function createTeam(hackathonId:number,request:CreateTeamRequest){
    const response=await api.post<TeamResponse>(`/hackathon/${hackathonId}/teams`,request);
    return response.data;
}

export async function joinTeam(request:JoinTeamRequest) {
    const response=await api.post<TeamResponse>('/teams/join',request);
    return response.data;
}

export async function getAllTeams(hackathonId:number){
    const response=await api.get<TeamResponse[]>(`/hackathon/${hackathonId}/teams`)
    return response.data;
}

export async function getMyeams(hackathonId:number){
    const response=await api.get<TeamResponse>(`/hackathon/${hackathonId}/teams/mine`)
    return response.data;
}

