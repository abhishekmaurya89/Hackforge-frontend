<script setup lang="ts">
import AuthLayout from '@/layouts/AuthLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import type { ResgisterRequest, UserRole } from '@/types/auth'
import axios from 'axios'
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const authStore = useAuthStore()
const roles: UserRole[] = ['JUDGE', 'ORGANIZER', 'PARTICIPANT']
const form = reactive<ResgisterRequest>({
  name: '',
  email: '',
  password: '',
  role: 'PARTICIPANT',
})
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref('')
async function handleRegister() {
  if (loading.value) return
  errorMessage.value = ''
  form.name = form.name.trim()
  form.email = form.email.trim()
  if (!form.name || !form.email || !form.password) {
    errorMessage.value = 'Please complete all required fields'
    return
  }
  if (form.password.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }
  if (form.password !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match'
    return
  }
  loading.value = true
  try {
    await authStore.register(form)
    await router.replace({ name: authStore.role?.toLowerCase() ?? 'login' })
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      errorMessage.value = 'An account with this email already exists'
    } else if (axios.isAxiosError(error) && error.response?.status === 400) {
      errorMessage.value = 'Please check your registration details'
    } else {
      errorMessage.value = 'Unable to create account. Please try again'
    }
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <AuthLayout>
    <h2 class="page-title">Create an account</h2>
    <p class="text-sm text-slate-500 mt-1">Join HackForge and get started</p>
    <form class="mt-6 space-y-4" @submit.prevent="handleRegister">
      <div>
        <label class="label" for="name">Name</label>
        <input
          id="name"
          class="input"
          v-model.trim="form.name"
          type="text"
          placeholder="Enter your name"
          autocomplete="name"
          maxlength="100"
          required
        />
      </div>
      <div>
        <label class="label" for="email">Email</label>
        <input
          class="input"
          id="email"
          v-model.trim="form.email"
          type="email"
          placeholder="Enter your email"
          autocomplete="email"
          required
        />
      </div>
      <div>
        <label class="label" for="password">Password</label>
        <input
          id="password"
          v-model="form.password"
          type="password"
          class="input"
          placeholder="Create a password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </div>
      <div>
        <label class="label" for="confirm-password">Confirm password</label>
        <input
          class="input"
          id="confirm-password"
          v-model="confirmPassword"
          type="password"
          placeholder="Confirm your password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </div>
      <div>
        <label class="label" for="role">Role</label>
        <select class="input" id="role" v-model="form.role">
          <option v-for="role in roles" :key="role" :value="role">{{ role }}</option>
        </select>
      </div>
      <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
      <button class="btn-primary w-full" type="submit" :disabled="loading">
        {{ loading ? 'Creating account...' : 'Register' }}
      </button>
    </form>
    <p class="text-center text-sm text-slate-500 mt-5">
      Already have an account?
      <RouterLink class="text-indigo-600 font-medium hover:underline" to="/login">Login</RouterLink>
    </p>
  </AuthLayout>
</template>
