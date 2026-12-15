<script setup lang="ts">
import type { NodeViewProps } from '@tiptap/vue-3'
import { NodeViewContent, NodeViewWrapper } from '@tiptap/vue-3'

const props = defineProps<NodeViewProps>()

const label = computed(() => {
  const firstNamedParagraph = props.node.children.find(child => child.type.name === 'paragraph' && child.textContent.trim())
  return firstNamedParagraph?.textContent.trim() || 'Задача без названия'
})

function setChecked(checked: boolean | 'indeterminate') {
  if (typeof checked === 'boolean' && props.editor.isEditable) {
    props.updateAttributes({ checked })
  }
}
</script>

<template>
  <NodeViewWrapper as="li" data-type="taskItem" :data-checked="node.attrs.checked" class="editor-task-item">
    <div contenteditable="false" class="shrink-0">
      <B24Checkbox
        :model-value="node.attrs.checked === true"
        :aria-label="label"
        :disabled="!editor.isEditable"
        size="md"
        @update:model-value="setChecked"
      />
    </div>
    <NodeViewContent as="div" class="min-w-0 flex-1" />
  </NodeViewWrapper>
</template>

<style scoped>
:global(.tiptap ul[data-type='taskList']) {
  padding-inline-start: 0;
}

.editor-task-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding-inline-start: 0;
}
</style>
