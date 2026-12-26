export interface CommentRequest {
  content: string
  taskId?: number | null
  mentionedUserIds?: number[]
}

export interface CommentView {
  id: number
  authorId: number
  authorName: string
  content: string
  mentionedUsers: { id: number; name: string }[]
  createdAt: string
}
