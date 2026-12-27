import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import App from './App.vue'
import './style.css'
import router from './router/index.ts'
import api from './services/api'
import { useAuthStore } from './stores/authStore'

const app = createApp(App)

app.use(createPinia())
app.use(PrimeVue, {
  unstyled: true,
  license: import.meta.env.VITE_PRIME_VUE_KEY,
})
const auth = useAuthStore()
api.interceptors.response.use(undefined, error => {
  if (error.response?.status === 401 && auth.token &&
      error.config?.headers?.Authorization === `Bearer ${auth.token}`) {
    auth.logout()
    void router.replace({ name: 'login', query: { expired: '1' } })
  }
  return Promise.reject(error)
})

app.use(router)
app.mount('#app')
