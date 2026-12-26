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
  <div>
    <h3>My Mentions</h3>
    <p v-if="loading">Loading mentions...</p>
    <p v-else-if="errorMessage">{{ errorMessage }}</p>
    <p v-else-if="!mentions.length">No mentions yet</p>
    <CommentList v-else :comments="mentions" @deleted="removeComment" />
  </div>
</template>
