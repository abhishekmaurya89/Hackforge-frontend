export interface CreateTeamRequest{
    name:string,
}

export interface JoinTeamRequest{
    hackathonId:number,
    inviteCode:string
}

export interface MemberResponse{
    id:number,
    name:string,
}

export interface TeamResponse{
    id:number,
    name:string,
    leaderId:number,
    inviteCode:string|null
    members:MemberResponse[]
}