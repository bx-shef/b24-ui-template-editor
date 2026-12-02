<script setup lang="ts">
import AlertIcon from '@bitrix24/b24icons-vue/outline/AlertIcon'
import ImageIcon from '@bitrix24/b24icons-vue/outline/ImageIcon'
import RefreshIcon from '@bitrix24/b24icons-vue/outline/RefreshIcon'
import type { NodeViewProps } from '@tiptap/vue-3'
import { NodeViewWrapper } from '@tiptap/vue-3'

const props = defineProps<NodeViewProps>()


const error = ref<string | null>(null)
const loading = ref(false)

const { csrf, headerName } = useCsrf()
async function onFileChange(file?: File | File[] | null) {
  if (!(file instanceof File)) return

  loading.value = true
  error.value = null

  try {
    const result = await $fetch('/api/upload', { method: 'POST', body: file, headers: { [headerName]: csrf } })

    const pos = props.getPos()
    if (typeof pos !== 'number') {
      return
    }

    props.editor
      .chain()
      .focus()
      .deleteRange({ from: pos, to: pos + 1 })
      .setImage({ src: result.url })
      .run()
  } catch (e) {
    error.value = (e as Error & { data: { message: string } }).data?.message || 'Не удалось загрузить изображение'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <NodeViewWrapper>
    <B24FileUpload
      accept="image/png,image/jpeg,image/gif,image/webp"
      label="Загрузите изображение"
      :description="error || 'PNG, JPEG, WebP или GIF, до 2 МБ'"
      :preview="false"
      class="min-h-48"
      :b24ui="{ description: error ? 'text-error' : '' }"
      @update:model-value="onFileChange"
    >
      <template #leading>
        <B24Avatar
          :icon="error ? AlertIcon : loading ? RefreshIcon : ImageIcon"
          size="xl"
          :b24ui="{ icon: [loading && 'animate-spin', error && 'text-error'] }"
        />
      </template>
    </B24FileUpload>
  </NodeViewWrapper>
</template>
