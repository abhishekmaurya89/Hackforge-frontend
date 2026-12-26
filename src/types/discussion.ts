export interface CommentRequest {
  content: string
  taskId?: number | null
  mentionedUserIds?: number[]
}

export interface CommentView {
  id: number
  teamId: number
  taskId: number | null
  authorId: number
  authorName: string
  content: string
  mentionedUserIds: number[]
  createdAt: string
}
