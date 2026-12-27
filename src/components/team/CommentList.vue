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
  <div class="space-y-4">
    <p v-if="errorMessage" class="error">
      {{ errorMessage }}
    </p>
    <p v-if="!comments.length" class="text-center text-slate-500 py-6">No comments yet.</p>
    <article
      v-for="comment in comments"
      :key="comment.id"
      class="bg-slate-50 rounded-lg p-4 space-y-2"
    >
      <div class="flex justify-between items-center">
        <div>
          <h4 class="font-semibold text-sm">
            {{ comment.authorName }}
          </h4>
          <small class="text-slate-500">
            {{ new Date(comment.createdAt).toLocaleString() }}
          </small>
        </div>
        <button
          v-if="comment.authorId === authStore.user?.userId"
          type="button"
          class="text-sm text-red-600 hover:underline cursor-pointer"
          @click="handleDelete(comment.id)"
        >
          Delete
        </button>
      </div>
      <p class="text-sm text-slate-700 whitespace-pre-wrap">{{ comment.content }}</p>
      <span
        v-if="comment.mentionedUsers.some((member) => member.id === authStore.user?.userId)"
        class="badge badge-blue"
      >
        Mentioned you
      </span>
    </article>
  </div>
</template>
