<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { addComment } from '@/services/discussionService'
import type { MemberResponse, TeamResponse } from '@/types/team'
import type { CommentView } from '@/types/discussion'
import { isNameCharacter, splitComment } from './mentions'
const props = defineProps<{ team: TeamResponse; taskId?: number }>()
const emit = defineEmits<{ posted: [comment: CommentView] }>()
const authStore = useAuthStore()
const content = ref('')
const loading = ref(false)
const errorMessage = ref('')
const suggestions = ref<MemberResponse[]>([])
const selectedMembers = ref<MemberResponse[]>([])
const input = ref<HTMLTextAreaElement | null>(null)
const highlights = ref<HTMLDivElement | null>(null)
const teammates = computed(() =>
  props.team.members.filter((member) => member.id !== authStore.user?.userId),
)
const draft = computed(() => splitComment(content.value, teammates.value, selectedMembers.value))
function findTeammates() {
  const box = input.value
  suggestions.value = []
  if (!box || loading.value) return
  const beforeCursor = box.value.slice(0, box.selectionStart)
  const at = beforeCursor.lastIndexOf('@')
  if (at < 0 || beforeCursor.endsWith(' ')) return
  if (isNameCharacter(beforeCursor.charAt(at - 1))) return
  const search = beforeCursor.slice(at + 1).toLowerCase()
  suggestions.value = teammates.value.filter(
    (member) =>
      member.name.toLowerCase().startsWith(search) &&
      !draft.value.mentionedUserIds.includes(member.id),
  )
}
function handleInput() {
  errorMessage.value = ''
  const ids = draft.value.mentionedUserIds
  selectedMembers.value = selectedMembers.value.filter((member) => ids.includes(member.id))
  findTeammates()
}
function insertMention(member: MemberResponse) {
  const box = input.value
  if (!box || loading.value) return
  if (draft.value.mentionedUserIds.includes(member.id)) return
  const end = box.selectionStart
  const start = box.value.slice(0, end).lastIndexOf('@')
  if (start < 0) return
  const remaining = box.maxLength - box.value.length + (end - start)
  const next = box.value.charAt(end)
  let mention = '@' + member.name
  if (isNameCharacter(next) || (!next && mention.length < remaining)) {
    mention += ' '
  }
  if (mention.length > remaining) {
    errorMessage.value = 'This mention would exceed the 2,000 character limit.'
    return
  }
  box.setRangeText(mention, start, end, 'end')
  content.value = box.value
  selectedMembers.value.push(member)
  suggestions.value = []
  errorMessage.value = ''
  box.focus()
}
function syncScroll() {
  if (input.value && highlights.value) {
    highlights.value.scrollTop = input.value.scrollTop
  }
}
async function postComment() {
  const text = content.value.trim()
  if (!text || loading.value || draft.value.duplicateName) return
  loading.value = true
  errorMessage.value = ''
  try {
    const comment = await addComment(props.team.id, {
      content: text,
      taskId: props.taskId,
      mentionedUserIds: draft.value.mentionedUserIds,
    })
    emit('posted', comment)
    content.value = ''
    selectedMembers.value = []
    suggestions.value = []
  } catch {
    errorMessage.value = 'Failed to post comment'
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <form class="space-y-3" @submit.prevent="postComment">
    <div class="relative">
      <div
        ref="highlights"
        aria-hidden="true"
        class="input absolute inset-0 pointer-events-none overflow-hidden border-transparent text-transparent whitespace-pre-wrap wrap-break-word"
      >
        <span
          v-for="(part, index) in draft.parts"
          :key="index"
          :class="{ 'rounded bg-indigo-100': part.highlighted }"
          >{{ part.text }}</span><br />
      </div>
      <textarea
        ref="input"
        v-model="content"
        class="input relative block bg-transparent whitespace-pre-wrap wrap-break-word"
        placeholder="Write a comment. Use @ to mention teammates"
        aria-label="Write a comment"
        rows="3"
        maxlength="2000"
        :disabled="loading"
        @input="handleInput"
        @click="findTeammates"
        @keyup="findTeammates"
        @scroll="syncScroll"
      ></textarea>
    </div>
    <div
      v-if="suggestions.length"
      class="max-h-40 overflow-y-auto rounded-lg border border-slate-200"
    >
      <button
        v-for="member in suggestions"
        :key="member.id"
        type="button"
        class="block w-full cursor-pointer px-4 py-2 text-left text-sm hover:bg-indigo-50"
        :disabled="loading"
        @mousedown.prevent
        @click="insertMention(member)"
      >
        {{ member.name }}
      </button>
    </div>
    <p v-else-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>
    <div class="flex items-center justify-between">
      <span class="text-xs text-slate-500"> {{ content.length }} / 2000 </span>
      <button
        type="submit"
        class="btn-primary"
        :disabled="loading || !content.trim() || !!draft.duplicateName"
      >
        {{ loading ? 'Posting...' : 'Post Comment' }}
      </button>
    </div>
  </form>
</template>
