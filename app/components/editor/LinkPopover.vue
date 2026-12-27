<script setup lang="ts">
import type { Editor } from '@tiptap/vue-3'

const props = defineProps<{
  editor: Editor
  autoOpen?: boolean
}>()

const open = ref(false)
const url = ref('')

const active = computed(() => props.editor.isActive('link'))
const disabled = computed(() => {
  if (!props.editor.isEditable) return true
  const { selection } = props.editor.state
  return selection.empty && !props.editor.isActive('link')
})

watch(() => props.editor, (editor, _, onCleanup) => {
  if (!editor) return

  const updateUrl = () => {
    const { href } = editor.getAttributes('link')
    url.value = href || ''
  }

  updateUrl()
  editor.on('selectionUpdate', updateUrl)

  onCleanup(() => {
    editor.off('selectionUpdate', updateUrl)
  })
}, { immediate: true })

watch(active, (isActive) => {
  if (isActive && props.autoOpen) {
    open.value = true
  }
})

function setLink() {
  if (!url.value) return

  const { selection } = props.editor.state
  const isEmpty = selection.empty
  const hasCode = props.editor.isActive('code')

  let chain = props.editor.chain().focus()

  // When linking code, extend the code mark range first to select the full code
  if (hasCode && !isEmpty) {
    chain = chain.extendMarkRange('code').setLink({ href: url.value })
  } else {
    chain = chain.extendMarkRange('link').setLink({ href: url.value })

    if (isEmpty) {
      chain = chain.insertContent({ type: 'text', text: url.value })
    }
  }

  chain.run()
  open.value = false
}

function removeLink() {
  props.editor
    .chain()
    .focus()
    .extendMarkRange('link')
    .unsetLink()
    .setMeta('preventAutolink', true)
    .run()

  url.value = ''
  open.value = false
}

function openLink() {
  if (!url.value) return
  let target: URL
  try { target = new URL(url.value, window.location.origin) } catch { return }
  if (['https:', 'http:', 'mailto:'].includes(target.protocol)) {
    window.open(target.href, '_blank', 'noopener,noreferrer')
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    setLink()
  }
}
</script>

<template>
  <B24Popover
    v-model:open="open"
    :b24ui="{ content: 'w-[min(22rem,calc(100vw-1rem))] p-0.5' }"
  >
    <B24Tooltip text="Ссылка">
      <B24Button
        aria-label="Ссылка"
        :aria-pressed="active"
        icon="i-bx24-outline-link"
        color="air-tertiary-no-accent"
        active-color="air-primary"


        size="sm"
        :active="active"
        :disabled="disabled"
      />
    </B24Tooltip>

    <template #content>
      <B24Input
        v-model="url"
        class="w-full"
        :b24ui="{ base: 'min-w-0' }"
        autofocus
        aria-label="Адрес ссылки"
        name="url"
        type="url"

        placeholder="Вставьте ссылку…"
        @keydown="handleKeyDown"
      >
        <div class="flex items-center mr-0.5">
          <B24Button
            icon="i-bx24-outline-lower-right-arrow"
            color="air-primary"

            size="sm"
            :disabled="!url && !active"
            title="Применить ссылку"
            @click="setLink"
          />

          <B24Separator
            orientation="vertical"
            class="h-6 mx-1"
          />

          <B24Button
            icon="i-bx24-outline-go-to-l"
            color="air-tertiary-no-accent"

            size="sm"
            :disabled="!url && !active"
            title="Открыть в новом окне"
            @click="openLink"
          />

          <B24Button
            icon="i-bx24-outline-trashcan"
            color="air-tertiary-no-accent"

            size="sm"
            :disabled="!url && !active"
            title="Удалить ссылку"
            @click="removeLink"
          />
        </div>
      </B24Input>
    </template>
  </B24Popover>
</template>
