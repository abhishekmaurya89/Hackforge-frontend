<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { deleteComment } from '@/services/discussionService'
import type { CommentView } from '@/types/discussion'
import { splitComment } from './mentions'
defineProps<{comments: CommentView[]}>()
const emit = defineEmits<{deleted: [commentId: number]}>()
const authStore = useAuthStore()
const errorMessage = ref('')
function mentionedMe(comment: CommentView) {
  return comment.mentionedUsers.some((member) => member.id === authStore.user?.userId)
}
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
    <p v-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <p v-if="!comments.length" class="py-6 text-center text-slate-500">No comments yet.</p>
    <article
      v-for="comment in comments"
      :key="comment.id"
      class="space-y-2 rounded-lg bg-slate-50 p-4"
    >
      <div class="flex items-center justify-between">
        <div>
          <h4 class="text-sm font-semibold">
            {{ comment.authorName }}
          </h4>
          <small class="text-slate-500">
            {{ new Date(comment.createdAt).toLocaleString() }}
          </small>
        </div>
        <button
          v-if="comment.authorId === authStore.user?.userId"
          type="button"
          class="cursor-pointer text-sm text-red-600 hover:underline"
          @click="handleDelete(comment.id)"
        >
          Delete
        </button>
      </div>
      <p class="whitespace-pre-wrap wrap-anywhere text-sm text-slate-700">
        <span
          v-for="(part, index) in splitComment(comment.content, comment.mentionedUsers).parts"
          :key="index"
          :class="{
            'rounded bg-indigo-100 font-semibold text-indigo-800': part.highlighted,
          }"
          >{{ part.text }}</span
        >
      </p>
      <span v-if="mentionedMe(comment)" class="badge badge-blue"> Mentioned you </span>
    </article>
  </div>
</template>
