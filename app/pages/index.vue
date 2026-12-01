<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

const initialNote =
  '<h2>Обстоятельства обращения</h2><p>Доверитель просит сверить условия поставки с фактическим сроком передачи товара.</p><h2>Документы к следующей встрече</h2><ul><li>Договор и приложения</li><li>Переписка о сроках</li><li>Акт передачи</li></ul><h2>Следующий шаг</h2><p>Согласовать с доверителем список вопросов по документам.</p>'
const draft = ref(initialNote)
const ready = ref(false)
const url = ref('')
const linkOpen = ref(false)
const notice = ref('')
let reportedSave = false
function reportCommand() {
  document.dispatchEvent(new CustomEvent('template-action', { detail: { name: 'editor_command' } }))
}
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
    if (!reportedSave) {
      reportedSave = true
      document.dispatchEvent(new CustomEvent('template-action', { detail: { name: 'draft_saved' } }))
    }
    notice.value = 'Черновик сохранён.'
  } catch {
    notice.value = 'Не удалось сохранить черновик.'
  }
})
</script>

<template>
  <main class="document">
    <h1 class="text-3xl font-bold">Протокол встречи с доверителем</h1>
    <p class="document-intro hidden sm:block">
      Введите / для выбора блока или @ для упоминания коллеги. Черновик сохраняется в этом браузере.
    </p>

    <B24Editor
      v-if="ready"
      v-slot="{ editor }"
      v-model="draft"
      content-type="html"
      placeholder="Введите текст или / для выбора блока"
      class="min-h-[65vh]"
      :b24ui="{ content: 'max-w-4xl mx-auto', base: 'px-6 py-8 sm:px-14' }"
    >
      <B24EditorSuggestionMenu
        :editor="editor"
        :items="[
          { kind: 'paragraph', label: 'Абзац' },
          { kind: 'heading', level: 2, label: 'Раздел протокола' },
          { kind: 'orderedList', label: 'Порядок действий' },
          { kind: 'blockquote', label: 'Цитата доверителя' }
        ]"
      />
      <B24EditorMentionMenu
        :editor="editor"
        :items="[{ label: 'Юрист' }, { label: 'Помощник юриста' }]"
      />
      <B24EditorToolbar
        layout="bubble"
        :editor="editor"
        :items="[
          { kind: 'mark', mark: 'bold', label: 'Жирное выделение' },
          { kind: 'mark', mark: 'italic', label: 'Наклонное выделение' }
        ]"
      />
      <B24EditorDragHandle :editor="editor" aria-label="Переместить блок" />
      <div
        class="editor-tools sticky top-0 z-10 flex items-center gap-2 border-y bg-(--paper) px-2 py-2"
      >
        <B24EditorToolbar
          :editor="editor"
          class="hidden sm:flex max-w-full flex-wrap"
          :b24ui="{ group: 'flex-wrap' }"
          :items="[
            { kind: 'mark', mark: 'bold', label: 'Полужирный', ariaLabel: 'Полужирный' },
            { kind: 'mark', mark: 'italic', label: 'Курсив' },
            { kind: 'heading', level: 2, label: 'Заголовок' },
            { kind: 'bulletList', label: 'Список' },
            { kind: 'blockquote', label: 'Цитата' },
            { kind: 'undo', label: 'Отменить' },
            { kind: 'redo', label: 'Вернуть' }
          ]"
        />
        <div class="flex items-center gap-2 sm:hidden">
          <B24EditorToolbar
            :editor="editor"
            :items="[
              { kind: 'mark', mark: 'bold', label: 'Полужирный', ariaLabel: 'Полужирный' },
              { kind: 'mark', mark: 'italic', label: 'Курсив', ariaLabel: 'Курсив' }
            ]"
          />
          <B24Popover
            ><B24Button label="Ещё" /><template #content
              ><B24EditorToolbar
                :editor="editor"
                :items="[
                  { kind: 'heading', level: 2, label: 'Заголовок' },
                  { kind: 'bulletList', label: 'Список' },
                  { kind: 'blockquote', label: 'Цитата' },
                  { kind: 'undo', label: 'Отменить' },
                  { kind: 'redo', label: 'Вернуть' }
                ]" /></template
          ></B24Popover>
        </div>
        <B24Popover
          v-model:open="linkOpen"
          @update:open="
            (open) => {
              if (open) url = editor.getAttributes('link').href || ''
            }
          "
        >
          <B24Button label="Ссылка" />
          <template #content
            ><div class="grid gap-2 p-3">
              <label>Адрес ссылки <B24Input v-model="url" type="url" /></label>
              <B24Button
                color="air-primary"
                label="Применить ссылку"
                :disabled="!/^https?:\/\/[^\s]+$/i.test(url)"
                @click="
                  () => {
                    reportCommand()
                    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
                    linkOpen = false
                  }
                "
              />
              <B24Button
                label="Убрать ссылку"
                @click="
                  () => {
                    editor.chain().focus().extendMarkRange('link').unsetLink().run()
                    linkOpen = false
                  }
                "
              /></div
          ></template>
        </B24Popover>
      </div>
    </B24Editor>

    <p role="status">{{ notice }}</p>
  </main>
</template>
