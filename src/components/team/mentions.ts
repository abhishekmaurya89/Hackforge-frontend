import type { MemberResponse } from '@/types/team'
export function isNameCharacter(character: string) {
  return /[a-zA-Z0-9_]/.test(character)
}
export function splitComment(text: string, members: MemberResponse[], selectedMembers = members) {
  const parts = []
  const mentionedUserIds: number[] = []
  const seenNames: string[] = []
  let duplicateName = ''
  let start = 0
  const names = members.map((member) => member.name)
  names.sort((a, b) => b.length - a.length)
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== '@') continue
    if (isNameCharacter(text.charAt(i - 1))) continue
    const after = text.slice(i + 1)
    const name = names.find(
      (name) => after.startsWith(name) && !isNameCharacter(after.charAt(name.length)),
    )
    if (!name) continue
    if (seenNames.includes(name)) {
      duplicateName = name
      continue
    }
    seenNames.push(name)
    const member = selectedMembers.find((member) => member.name === name)
    if (!member) continue
    if (start < i) {
      parts.push({
        text: text.slice(start, i),
        highlighted: false,
      })
    }
    parts.push({
      text: '@' + name,
      highlighted: true,
    })
    mentionedUserIds.push(member.id)
    start = i + name.length + 1
    i = start - 1
  }
  if (start < text.length) {
    parts.push({
      text: text.slice(start),
      highlighted: false,
    })
  }
  return {
    parts,
    mentionedUserIds,
    duplicateName,
  }
}
