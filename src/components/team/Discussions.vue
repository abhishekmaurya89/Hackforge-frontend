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
  <div>
    <h3>Discussion</h3>
    <p v-if="loading">Loading comments...</p>
    <p v-else-if="errorMessage">{{ errorMessage }}</p>
    <div v-else>
      <CommentList :comments="comments" @deleted="removeComment" />
      <CommentForm
        v-if="props.taskId !== undefined"
        :team="props.team"
        :task-id="props.taskId"
        @posted="comments.push($event)"
      />
    </div>
  </div>
</template>
