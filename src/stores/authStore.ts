import type { AuthResponse, LoginRequest, ResgisterRequest, User } from '@/types/auth'
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { loginUser, registerUser } from '@/services/authService'
import { setAuthToken } from '@/services/api'
import { jwtDecode } from 'jwt-decode'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isAuthenticated = computed(() => !!token.value)

  const role = computed(() => user.value?.userRole)

  function setSession(data: AuthResponse) {
    const { token: accessToken, ...userDetails } = data
    token.value = accessToken
    setAuthToken(accessToken)
    user.value = userDetails
    sessionStorage.setItem('auth', JSON.stringify(data))
  }

  async function login(credentials: LoginRequest) {
    const data = await loginUser(credentials)
    setSession(data)
  }

  async function register(userData: ResgisterRequest) {
    const data = await registerUser(userData)
    setSession(data)
  }

  function logout() {
    user.value = null
    token.value = null
    setAuthToken(null)
    sessionStorage.removeItem('auth')
  }

  function restoreSession() {
    const storedAuth = sessionStorage.getItem('auth')
    if (!storedAuth) {
      return
    }
    try {
      const session: AuthResponse = JSON.parse(storedAuth)
      const { exp } = jwtDecode<{ exp?: number }>(session.token)
      if (!exp || exp * 1000 <= Date.now()) {
        logout()
        return
      }
      setSession(session)
    } catch {
      logout()
    }
  }

  restoreSession()

  return {
    user,
    token,
    isAuthenticated,
    role,
    login,
    register,
    logout,
  }
})
