export type UserRole='ORGANIZER'|'JUDGE'|'PARTICIPANT'

export interface LoginRequest{
    email:string,
    password:string
}

export interface ResgisterRequest{
    name:string,
    email:string,
    password:string,
    role:UserRole
}

export interface User{
    userId:number,
    name:string,
    email:string,
    userRole:UserRole
}
export interface AuthResponse extends User{
    token:string,
}


