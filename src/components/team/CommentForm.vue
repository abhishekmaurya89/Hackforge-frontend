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
  <form class="space-y-3" @submit.prevent="postComment">
    <textarea
      class="input"
      v-model="content"
      placeholder="Write a comment. Use @ to mention teammates"
      aria-label="Write a comment"
      rows="3"
      maxlength="2000"
      :disabled="loading"
    ></textarea>
    <div
      v-if="suggestions?.length"
      class="border border-slate-200 rounded-lg max-h-40 overflow-y-auto"
    >
      <button
        v-for="member in suggestions"
        :key="member.id"
        type="button"
        class="block w-full text-left text-sm px-4 py-2 hover:bg-indigo-50 cursor-pointer"
        :disabled="loading"
        @click="mentionedMember(member)"
      >
        {{ member.name }}
      </button>
    </div>
    <p v-if="errorMessage" class="error">
      {{ errorMessage }}
    </p>
    <div class="flex justify-between items-center">
      <span class="text-xs text-slate-500"> {{ content.length }} / 2000 </span>
      <button type="submit" class="btn-primary" :disabled="loading || !content.trim()">
        {{ loading ? 'Posting...' : 'Post Comment' }}
      </button>
    </div>
  </form>
</template>
