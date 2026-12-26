<script setup lang="ts">
import type { MemberResponse, TeamResponse } from '@/types/team'
import type { CommentView } from '@/types/discussion'
import { computed, ref } from 'vue'
import { addComment } from '@/services/discussionService'
const props = defineProps<{ team: TeamResponse; taskId?: number }>()
const emit = defineEmits<{ posted: [comment: CommentView] }>()
const content = ref('')
const loading = ref(false)
const errorMessage = ref('')
const mentionedMembers = ref<MemberResponse[]>([])
const lastWord = computed(() => {
  return content.value.split(/\s/).pop() || ''
})
const suggestions = computed(() => {
  if (!lastWord.value.startsWith('@')) {
    return
  }
  const keyword = lastWord.value.slice(1).toLowerCase()
  return props.team.members.filter((member) => member.name.toLowerCase().startsWith(keyword))
})

function mentionedMember(member: MemberResponse) {
  const index = content.value.lastIndexOf('@')
  content.value = content.value.slice(0, index) + `@${member.name}`
  if (!mentionedMembers.value.some((m) => m.id === member.id)) {
    mentionedMembers.value.push(member)
  }
}

async function postComment() {
  if (!content.value.trim()) {
    return
  }
  loading.value = true
  errorMessage.value = ''
  const mentionedUserIds = mentionedMembers.value
    .filter((member) => content.value.includes(`@${member.name}`))
    .map((member) => member.id)
  try {
    const comment = await addComment(props.team.id, {
      content: content.value.trim(),
      taskId: props.taskId,
      mentionedUserIds,
    })
    emit('posted', comment)
    content.value = ''
    mentionedMembers.value = []
  } catch {
    errorMessage.value = 'Failed to post comment'
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <form @submit.prevent="postComment">
    <textarea
      v-model="content"
      placeholder="write a comment"
      rows="3"
      maxlength="2000"
      :disabled="loading"
    ></textarea>
    <div v-if="suggestions?.length">
      <button
        v-for="member in suggestions"
        :key="member.id"
        type="button"
        @click="mentionedMember(member)"
      >
        {{ member.name }}
      </button>
    </div>
    <p v-if="errorMessage">{{ errorMessage }}</p>
    <button type="submit" :disabled="loading || !content.trim()">
      {{ loading ? 'Postng' : 'Post Comment' }}
    </button>
  </form>
</template>
