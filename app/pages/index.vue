<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

const draft = ref('')
const ready = ref(false)
const url = ref('')
const notice = ref('')
const key = 'b24-editor-deal-note-v1'

onMounted(() => {
  try {
    draft.value = localStorage.getItem(key) ?? ''
  } catch {
    notice.value = 'Хранилище браузера недоступно.'
  }
  ready.value = true
})

watch(draft, (value) => {
  if (!ready.value) return
  try {
    localStorage.setItem(key, value)
    notice.value = 'Черновик сохранён.'
  } catch {
    notice.value = 'Не удалось сохранить черновик.'
  }
})
</script>

<template>
  <B24Container class="grid gap-4 py-8 text-(--ui-color-base-0)">
    <h1 class="text-3xl font-bold">Заметка к сделке</h1>
    <B24Card>
      <B24Editor v-if="ready" v-slot="{ editor }" v-model="draft" content-type="html" placeholder="Начните заметку">
        <div class="flex flex-wrap items-center gap-2">
          <B24Button label="Полужирный" :aria-pressed="editor.isActive('bold')" @click="editor.chain().focus().toggleBold().run()" />
          <B24Button label="Курсив" :aria-pressed="editor.isActive('italic')" @click="editor.chain().focus().toggleItalic().run()" />
          <label>Адрес ссылки <B24Input v-model="url" type="url" /></label>
          <B24Button label="Применить ссылку" :disabled="!/^https?:\/\/[^\s]+$/i.test(url)" @click="editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()" />
          <B24Button label="Убрать ссылку" @click="editor.chain().focus().extendMarkRange('link').unsetLink().run()" />
        </div>
      </B24Editor>
    </B24Card>
    <p role="status">{{ notice }}</p>
  </B24Container>
</template>
