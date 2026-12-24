import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import App from './App.vue'
import './style.css'
import router from './router/index.ts'

const app = createApp(App)

app.use(createPinia())
app.use(PrimeVue, {
  unstyled: true,
  license: import.meta.env.VITE_PRIME_VUE_KEY,
})
app.use(router)
app.mount('#app')
