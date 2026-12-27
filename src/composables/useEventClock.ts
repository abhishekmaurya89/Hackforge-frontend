import { onScopeDispose, ref } from 'vue'
export function useEventClock() {
  const now = ref(Date.now())
  const timer = window.setInterval(() => {
    now.value = Date.now()
  }, 1000)
  onScopeDispose(() => window.clearInterval(timer))
  return now
}
