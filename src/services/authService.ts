import axios from "axios";
import type { LoginRequest,ResgisterRequest,AuthResponse } from "@/types/auth";
import api from "./api";

export async function loginUser(credentials:LoginRequest) {
    const response=await(api.post<AuthResponse>('/auth/login',credentials))
    return response.data;
}

export async function registerUser(user:ResgisterRequest){
    const response=await(api.post<AuthResponse>('/auth/register',user))
    return response.data;
}
