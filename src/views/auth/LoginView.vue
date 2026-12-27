<template>
  <AuthLayout>
    <h2 class="page-title">Welcome Back</h2>
    <p class="text-sm text-slate-500 mt-1">Sign in to your HackForge account</p>
    <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
      <div>
        <label class="label" for="email">Email</label>
        <input class="input" type="email" placeholder="Enter your email" v-model.trim="form.email" required />
      </div>
      <div>
        <label class="label" for="password">Password</label>
        <input
          class="input"
          type="password"
          placeholder="Enter your password"
          v-model="form.password"
        />
      </div>
      <p class="error" v-if="errorMessage" role="alert">{{ errorMessage }}</p>
      <button class="btn-primary w-full" type="submit" :disabled="loading">
        {{ loading ? 'Signing in...' : 'Login' }}
      </button>
    </form>
    <p class="text-sm text-center text-slate-500">
      Don't have account?
      <RouterLink class="text-indigo-600 font-medium hover:underline" to="/register"
        >Register</RouterLink
      >
    </p>
  </AuthLayout>
</template>

<script setup lang="ts">
import AuthLayout from '@/layouts/AuthLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import type { LoginRequest } from '@/types/auth'
import axios from 'axios'
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const authStore = useAuthStore()
const router = useRouter()
const form = reactive<LoginRequest>({
  email: '',
  password: '',
})

const loading = ref(false)
const errorMessage = ref(useRoute().query.expired ? 'Your session expired. Please sign in again.' : '')
async function handleLogin() {
  if (loading.value) return
  loading.value = true
  errorMessage.value = ''
  try {
    await authStore.login(form)
    if (authStore.role) {
      await router.replace({
        name: authStore.role.toLowerCase(),
      })
    }
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      errorMessage.value = 'Invalid email or password'
    } else {
      errorMessage.value = 'Unable to sign in. Please try again'
    }
  } finally {
    loading.value = false
  }
}
</script>
