<script setup lang="ts">
import { ref, onMounted } from 'vue'
import CommentForm from './CommentForm.vue'
import CommentList from './CommentList.vue'
import { getComments } from '@/services/discussionService'
import type { CommentView } from '@/types/discussion'
import type { TeamResponse } from '@/types/team'
const props = defineProps<{ team: TeamResponse; taskId?: number }>()
const comments = ref<CommentView[]>([])
const loading = ref(false)
const errorMessage = ref('')
async function loadComments() {
  loading.value = true
  try {
    comments.value = await getComments(props.team.id, props.taskId)
  } catch {
    errorMessage.value = 'Failed to load comments'
  } finally {
    loading.value = false
  }
}
function removeComment(commentId: number) {
  comments.value = comments.value.filter((comment) => comment.id !== commentId)
}
onMounted(loadComments)
</script>
<template>
  <div class="card space-y-4">
    <div class="flex items-center gap-3">
      <h3 class="text-lg font-semibold">
        {{ props.taskId ? 'Task Discussion' : 'Team Discussion' }}
      </h3>
      <span v-if="!loading && !errorMessage" class="badge badge-grey">
        {{ comments.length }}
      </span>
    </div>
    <p v-if="loading" class="text-slate-500">Loading comments...</p>
    <p v-else-if="errorMessage" class="error">
      {{ errorMessage }}
    </p>
    <div v-else class="space-y-5">
      <CommentList :comments="comments" @deleted="removeComment" />
      <div class="border-t border-slate-200 pt-4">
        <CommentForm :team="props.team" :task-id="props.taskId" @posted="comments.push($event)" />
      </div>
    </div>
  </div>
</template>
