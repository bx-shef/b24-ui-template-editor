import type { EditorMentionMenuItem } from '@bxshefby/b24ui-nuxt'
import type { CollaborationUser } from './useEditorCollaboration'

const FALLBACK_USERS = ['Анна', 'Борис', 'Марина'].map(label => ({ label, avatar: { alt: label } }))

export function useEditorMentions(collaborationUsers?: Ref<CollaborationUser[]>) {
  const items = computed<EditorMentionMenuItem[]>(() => {
    if (!collaborationUsers?.value?.length) {
      return FALLBACK_USERS
    }

    return collaborationUsers.value.map(user => ({
      label: user.name,
      avatar: {
        alt: user.name,
        style: { color: user.color }
      }
    }))
  })

  return {
    items
  }
}
