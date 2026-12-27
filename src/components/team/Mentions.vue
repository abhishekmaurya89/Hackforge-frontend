<script setup lang="ts">
import { ref, onMounted } from 'vue'
import CommentList from './CommentList.vue'
import { getMyMentions } from '@/services/discussionService'
import type { CommentView } from '@/types/discussion'
const props = defineProps<{ teamId: number }>()
const mentions = ref<CommentView[]>([])
const loading = ref(false)
const errorMessage = ref('')
async function loadMentions() {
  loading.value = true
  try {
    mentions.value = await getMyMentions(props.teamId)
  } catch {
    errorMessage.value = 'Failed to load mentions'
  } finally {
    loading.value = false
  }
}
function removeComment(commentId: number) {
  mentions.value = mentions.value.filter((comment) => comment.id !== commentId)
}
onMounted(loadMentions)
</script>
<template>
  <div class="card space-y-4">
    <div class="flex items-center gap-3">
      <h3 class="text-lg font-semibold">My Mentions</h3>
      <span v-if="!loading && !errorMessage" class="badge badge-blue">
        {{ mentions.length }}
      </span>
    </div>
    <p v-if="loading" class="text-slate-500">Loading mentions...</p>
    <p v-else-if="errorMessage" class="error">
      {{ errorMessage }}
    </p>
    <p v-else-if="!mentions.length" class="text-center text-slate-500 py-6">No mentions yet.</p>
    <CommentList v-else :comments="mentions" @deleted="removeComment" />
  </div>
</template>
