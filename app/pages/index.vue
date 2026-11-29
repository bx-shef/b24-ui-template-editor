<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

const initialNote =
  '<h2>Обстоятельства обращения</h2><p>Доверитель просит сверить условия поставки с фактическим сроком передачи товара.</p><h2>Документы к следующей встрече</h2><ul><li>Договор и приложения</li><li>Переписка о сроках</li><li>Акт передачи</li></ul><h2>Следующий шаг</h2><p>Согласовать с доверителем список вопросов по документам.</p>'
const draft = ref(initialNote)
const ready = ref(false)
const url = ref('')
const notice = ref('')
const key = 'b24-editor-deal-note-v1'

onMounted(() => {
  try {
    draft.value = localStorage.getItem(key) ?? initialNote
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
  <main class="document">
    <h1 class="text-3xl font-bold">Протокол встречи с доверителем</h1>
    <p class="document-intro">
      Рабочий черновик юридического бюро. Редактируйте пункты встречи; изменения сохраняются в этом
      браузере.
    </p>
    <B24Card>
      <B24Editor
        v-if="ready"
        v-slot="{ editor }"
        v-model="draft"
        content-type="html"
        placeholder="Начните заметку"
      >
        <div class="flex flex-wrap items-center gap-2">
          <B24Button
            label="Полужирный"
            :aria-pressed="editor.isActive('bold')"
            @click="editor.chain().focus().toggleBold().run()"
          />
          <B24Button
            label="Курсив"
            :aria-pressed="editor.isActive('italic')"
            @click="editor.chain().focus().toggleItalic().run()"
          />
          <label>Адрес ссылки <B24Input v-model="url" type="url" /></label>
          <B24Button
            label="Применить ссылку"
            :disabled="!/^https?:\/\/[^\s]+$/i.test(url)"
            @click="editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()"
          />
          <B24Button
            label="Убрать ссылку"
            @click="editor.chain().focus().extendMarkRange('link').unsetLink().run()"
          />
        </div>
      </B24Editor>
    </B24Card>
    <p role="status">{{ notice }}</p>
  </main>
</template>
