<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { deleteComment } from '@/services/discussionService'
import type { CommentView } from '@/types/discussion'
const props = defineProps<{ comments: CommentView[] }>()
const emit = defineEmits<{ deleted: [commentId: number] }>()
const authStore = useAuthStore()
const errorMessage = ref('')
async function handleDelete(commentId: number) {
  if (!confirm('Delete this comment?')) return
  errorMessage.value = ''
  try {
    await deleteComment(commentId)
    emit('deleted', commentId)
  } catch {
    errorMessage.value = 'Failed to delete comment'
  }
}
</script>
<template>
  <div>
    <p v-if="errorMessage">{{ errorMessage }}</p>
    <p v-if="!comments.length">No comments yet</p>
    <article v-for="comment in comments" :key="comment.id">
      <h4>{{ comment.authorName }}</h4>
      <small>
        {{ new Date(comment.createdAt).toLocaleString() }}
      </small>
      <p>{{ comment.content }}</p>
      <span v-if="comment.mentionedUsers.some(member => member.id === authStore.user?.userId)">
        Mentioned you
      </span>
      <button
        v-if="comment.authorId === authStore.user?.userId"
        type="button"
        @click="handleDelete(comment.id)"
      >
        Delete
      </button>
    </article>
  </div>
</template>
