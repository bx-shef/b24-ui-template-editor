<script setup lang="ts">
import { onMounted, ref, shallowRef, watch } from 'vue'
import type { Editor } from '@tiptap/core'
import { Emoji } from '@tiptap/extension-emoji'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import {
  DocumentImage,
  emojis,
  imageMimeTypes,
  localImage,
  proposeText,
  textActions,
  type TextAction
} from '~/utils/editorDocument'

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
const route = useRoute()
const roomPattern = /^[a-z0-9-]{1,48}$/i
const room = computed(() =>
  typeof route.query.room === 'string' && roomPattern.test(route.query.room)
    ? route.query.room.toLowerCase()
    : ''
)
const key = computed(() => 'b24-editor-deal-note-v1' + (room.value ? ':' + room.value : ''))
const roomOpen = ref(false)
const roomName = ref('')
const roomLink = ref('')

function loadDraft() {
  try {
    draft.value = localStorage.getItem(key.value) ?? initialNote
    notice.value = ''
  } catch {
    notice.value = 'Хранилище браузера недоступно.'
  }
}
function receiveDraft(event: StorageEvent) {
  if (event.key !== key.value || !room.value || event.newValue === null) return
  if (localStorage.getItem(key.value) !== event.newValue) return
  draft.value = event.newValue
  notice.value = 'Черновик обновлён в другой вкладке.'
}
onMounted(() => {
  loadDraft()
  window.addEventListener('storage', receiveDraft)
  ready.value = true
})
onBeforeUnmount(() => {
  window.removeEventListener('storage', receiveDraft)
  closeDeviceDialog()
})
watch(key, () => {
  proposal.value = undefined
  closeDeviceDialog()
  uploadTarget.value = undefined
  if (ready.value) loadDraft()
})
watch(draft, (value) => {
  if (!ready.value) return
  try {
    if (localStorage.getItem(key.value) === value) return
    localStorage.setItem(key.value, value)
    if (!reportedSave) {
      reportedSave = true
      document.dispatchEvent(
        new CustomEvent('template-action', { detail: { name: 'draft_saved' } })
      )
    }
    notice.value = 'Черновик сохранён.'
  } catch {
    notice.value =
      'Не удалось сохранить черновик в браузере. Скачайте документ, чтобы сохранить копию.'
  }
})
function showRoom() {
  roomName.value = room.value
  roomLink.value = room.value ? window.location.href : ''
  roomOpen.value = true
}
async function changeRoom(value: string) {
  if (value && !roomPattern.test(value)) return
  await navigateTo({ path: route.path, query: { ...route.query, room: value || undefined } })
  roomLink.value = value ? window.location.href : ''
  roomName.value = room.value
}
const extensions = [
  DocumentImage,
  Emoji.configure({ emojis }),
  TaskList,
  TaskItem.configure({ nested: true }),
  TableKit
]

type Target = { editor: Editor; doc: Editor['state']['doc']; from: number; to: number }
function target(editor: Editor): Target {
  const { from, to } = editor.state.selection
  return { editor, doc: editor.state.doc, from, to }
}
const proposal = shallowRef<Target & { text: string; device?: boolean }>()
function suggest(editor: Editor, action: TextAction) {
  const selection = target(editor)
  if (action !== 'continue' && selection.from === selection.to) {
    notice.value = 'Выделите текст для обработки.'
    return
  }
  const context =
    action === 'continue'
      ? selection.doc.textBetween(Math.max(0, selection.to - 1200), selection.to, ' ')
      : selection.doc.textBetween(selection.from, selection.to, '\n')
  const text = proposeText(action, context)
  if (!text) return
  const from = action === 'continue' ? selection.to : selection.from
  proposal.value = { ...selection, from, text: action === 'continue' ? ` ${text}` : text }
}
function applyProposal() {
  const selected = proposal.value
  if (!selected?.text.trim()) return
  proposal.value = undefined
  if (selected.editor.state.doc !== selected.doc) {
    notice.value = 'Текст изменился. Запросите предложение заново.'
    return
  }
  const lines = selected.text.split('\n').map((text) => ({ type: 'text', text }))
  const content =
    lines.length === 1 ? lines[0]! : lines.map((text) => ({ type: 'paragraph', content: [text] }))
  selected.editor
    .chain()
    .focus()
    .insertContentAt({ from: selected.from, to: selected.to }, content)
    .run()
  reportCommand()
}
function updateDeviceProposal(text: string) {
  if (proposal.value?.device) proposal.value = { ...proposal.value, text }
}
function proposalKeys(event: KeyboardEvent) {
  if (
    !proposal.value ||
    !(event.target instanceof HTMLElement) ||
    !event.target.closest('[contenteditable="true"]')
  )
    return
  if (event.key === 'Tab' && !event.shiftKey) {
    event.preventDefault()
    applyProposal()
  } else if (event.key === 'Escape') {
    proposal.value = undefined
  }
}

const deviceTarget = shallowRef<Target & { text: string }>()
const deviceOpen = computed({
  get: () => Boolean(deviceTarget.value),
  set: (open) => {
    if (!open) closeDeviceDialog()
  }
})
const deviceBusy = ref(false)
const deviceProgress = ref('')
const deviceError = ref('')
let deviceModule: typeof import('~/utils/editorDevice') | undefined
let deviceJob: AbortController | undefined

function openDeviceDialog(editor: Editor) {
  const selection = target(editor)
  const text = selection.doc.textBetween(selection.from, selection.to, '\n').trim()
  if (!text) {
    notice.value = 'Выделите текст для Qwen.'
    return
  }
  if (text.length > 1200) {
    notice.value = 'Выделите фрагмент длиной до 1200 символов.'
    return
  }
  deviceProgress.value = ''
  deviceError.value = ''
  deviceTarget.value = { ...selection, text }
}

function closeDeviceDialog() {
  deviceJob?.abort()
  deviceJob = undefined
  deviceBusy.value = false
  deviceTarget.value = undefined
  deviceModule?.releaseEditorModel()
}

async function generateProposal() {
  const selection = deviceTarget.value
  if (!selection || deviceBusy.value) return
  if (selection.editor.state.doc !== selection.doc) {
    deviceError.value = 'Текст изменился. Закройте окно и выделите фрагмент заново.'
    return
  }
  const job = new AbortController()
  deviceJob = job
  deviceBusy.value = true
  deviceError.value = ''
  deviceProgress.value = 'Запускаем Qwen…'
  try {
    deviceModule ??= await import('~/utils/editorDevice')
    job.signal.throwIfAborted()
    const text = await deviceModule.generateEditorText(selection.text, job.signal, (progress) => {
      if (deviceJob === job) deviceProgress.value = progress
    })
    if (deviceJob !== job) return
    if (selection.editor.state.doc !== selection.doc) {
      deviceError.value = 'Текст изменился. Закройте окно и выделите фрагмент заново.'
      return
    }
    proposal.value = { ...selection, text, device: true }
    deviceTarget.value = undefined
  } catch (error) {
    if (deviceJob === job)
      deviceError.value =
        error instanceof Error ? error.message : 'Не удалось подготовить предложение.'
  } finally {
    if (deviceJob === job) {
      deviceJob = undefined
      deviceBusy.value = false
      deviceProgress.value = ''
    }
  }
}

const uploadTarget = shallowRef<Target & { replace: boolean }>()
const uploadOpen = computed({
  get: () => Boolean(uploadTarget.value),
  set: (open) => {
    if (!open) uploadTarget.value = undefined
  }
})
const fileBusy = ref(false)
const fileError = ref('')
function openUpload(editor: Editor, replace = false) {
  fileError.value = ''
  uploadTarget.value = { ...target(editor), replace }
}
async function upload(file: File | null | undefined) {
  const selected = uploadTarget.value
  if (!selected || !file || fileBusy.value) return
  fileBusy.value = true
  fileError.value = ''
  try {
    const attrs = await localImage(file)
    if (uploadTarget.value !== selected) return
    if (selected.editor.state.doc !== selected.doc) {
      fileError.value = 'Документ изменился. Откройте выбор файла ещё раз.'
      return
    }
    const at = selected.replace ? { from: selected.from, to: selected.to } : selected.to
    selected.editor.chain().focus().insertContentAt(at, { type: 'image', attrs }).run()
    uploadTarget.value = undefined
    reportCommand()
  } catch (error) {
    fileError.value =
      error instanceof DOMException
        ? 'Не удалось прочитать файл как изображение.'
        : (error as Error).message
  } finally {
    fileBusy.value = false
  }
}
function download(href: string, name: string) {
  const link = document.createElement('a')
  link.href = href
  link.download = name
  link.click()
}
function downloadDocument(editor: Editor) {
  const file = new Blob(
    ['<!doctype html><meta charset="utf-8"><title>Протокол встречи</title>', editor.getHTML()],
    { type: 'text/html;charset=UTF-8' }
  )
  const href = URL.createObjectURL(file)
  download(href, 'Протокол.html')
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
}
function imageDownload(editor: Editor) {
  const src = editor.getAttributes('image').src
  if (typeof src === 'string' && /^data:image\/(?:png|jpeg|webp);base64,/i.test(src))
    download(src, 'Изображение.' + src.slice(11, src.indexOf(';')))
}
const commands = {
  localImage: {
    execute: (editor: Editor) => {
      openUpload(editor)
      return editor.chain()
    },
    canExecute: () => true,
    isActive: () => false
  },
  localTable: {
    execute: (editor: Editor) =>
      editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
    canExecute: (editor: Editor) => editor.can().insertTable(),
    isActive: (editor: Editor) => editor.isActive('table')
  },
  localContinue: {
    execute: (editor: Editor) => {
      suggest(editor, 'continue')
      return editor.chain().focus()
    },
    canExecute: () => true,
    isActive: () => false
  }
}
function documentMenu(editor: Editor) {
  return [
    [
      { label: 'Добавить изображение', onSelect: () => openUpload(editor) },
      { label: 'Вставить таблицу', onSelect: () => commands.localTable.execute(editor).run() },
      { label: 'Скачать документ', onSelect: () => downloadDocument(editor) },
      { label: 'Открыть комнату', onSelect: showRoom }
    ],
    textActions.map((action) => ({
      label: action.label,
      onSelect: () => suggest(editor, action.value)
    })),
    [{ label: 'Переписать выделение с Qwen', onSelect: () => openDeviceDialog(editor) }],
    ...(editor.isActive('image')
      ? [
          [
            { label: 'Скачать изображение', onSelect: () => imageDownload(editor) },
            { label: 'Заменить изображение', onSelect: () => openUpload(editor, true) },
            {
              label: 'Удалить изображение',
              onSelect: () => editor.chain().focus().deleteSelection().run()
            }
          ]
        ]
      : []),
    ...(editor.isActive('table')
      ? [
          [
            {
              label: 'Добавить строку выше',
              onSelect: () => editor.chain().focus().addRowBefore().run()
            },
            {
              label: 'Добавить строку ниже',
              onSelect: () => editor.chain().focus().addRowAfter().run()
            },
            {
              label: 'Добавить столбец слева',
              onSelect: () => editor.chain().focus().addColumnBefore().run()
            },
            {
              label: 'Добавить столбец справа',
              onSelect: () => editor.chain().focus().addColumnAfter().run()
            },
            { label: 'Удалить строку', onSelect: () => editor.chain().focus().deleteRow().run() },
            {
              label: 'Удалить столбец',
              onSelect: () => editor.chain().focus().deleteColumn().run()
            },
            { label: 'Удалить таблицу', onSelect: () => editor.chain().focus().deleteTable().run() }
          ]
        ]
      : [])
  ]
}
</script>

<template>
  <main class="document" @keydown.capture="proposalKeys">
    <h1 class="text-3xl font-bold">Протокол встречи с доверителем</h1>
    <p class="document-intro hidden sm:block">
      Введите / для выбора блока или @ для упоминания коллеги. Черновик сохраняется в этом браузере.
    </p>

    <p v-if="room" class="my-2 text-sm" role="status">
      Комната {{ room }} · вкладки этого браузера
    </p>
    <B24Editor
      v-if="ready"
      :key="key"
      v-slot="{ editor, handlers }"
      v-model="draft"
      :image="false"
      :extensions="extensions"
      :handlers="commands"
      content-type="html"
      placeholder="Введите текст или / для выбора блока"
      class="min-h-[65vh]"
      :b24ui="{ content: 'max-w-4xl mx-auto', base: 'px-6 py-8 sm:px-14' }"
    >
      <B24EditorSuggestionMenu
        :editor="editor"
        :items="[
          { kind: 'paragraph', label: 'Абзац' },
          { kind: 'heading', level: 1, label: 'Заголовок' },
          { kind: 'heading', level: 2, label: 'Раздел протокола' },
          { kind: 'heading', level: 3, label: 'Подраздел' },
          { kind: 'bulletList', label: 'Маркированный список' },
          { kind: 'taskList', label: 'Чек-лист' },
          { kind: 'codeBlock', label: 'Блок кода' },
          { kind: 'horizontalRule', label: 'Разделитель' },
          { kind: 'localTable', label: 'Таблица' },
          { kind: 'localImage', label: 'Изображение' },
          { kind: 'mention', label: 'Упоминание' },
          { kind: 'emoji', label: 'Эмодзи' },
          { kind: 'localContinue', label: 'Продолжить текст' },
          { kind: 'orderedList', label: 'Порядок действий' },
          { kind: 'blockquote', label: 'Цитата доверителя' }
        ]"
      />
      <B24EditorMentionMenu
        :editor="editor"
        :items="[{ label: 'Юрист' }, { label: 'Помощник юриста' }]"
      />
      <B24EditorEmojiMenu :editor="editor" :items="emojis" />
      <B24EditorToolbar
        layout="bubble"
        :editor="editor"
        :items="[
          { kind: 'mark', mark: 'bold', label: 'Жирное выделение' },
          { kind: 'mark', mark: 'italic', label: 'Наклонное выделение' },
          { kind: 'mark', mark: 'underline', label: 'Подчеркнуть' },
          { kind: 'mark', mark: 'strike', label: 'Зачеркнуть' },
          { kind: 'mark', mark: 'code', label: 'Код' }
        ]"
      />
      <B24EditorDragHandle v-slot="{ onClick }" :editor="editor">
        <B24DropdownMenu
          :modal="false"
          :items="[
            {
              label: 'Дублировать блок',
              onSelect: () => {
                const block = onClick()
                if (block) handlers.duplicate.execute(editor, block).run()
              }
            },
            {
              label: 'Переместить выше',
              onSelect: () => {
                const block = onClick()
                if (block) handlers.moveUp.execute(editor, block).run()
              }
            },
            {
              label: 'Переместить ниже',
              onSelect: () => {
                const block = onClick()
                if (block) handlers.moveDown.execute(editor, block).run()
              }
            },
            {
              label: 'Удалить блок',
              onSelect: () => {
                const block = onClick()
                if (block) handlers.delete.execute(editor, block).run()
              }
            }
          ]"
        >
          <B24Button size="xs" label="Блок" aria-label="Действия с блоком" use-dropdown />
        </B24DropdownMenu>
      </B24EditorDragHandle>
      <div
        class="editor-tools sticky top-0 z-10 flex flex-wrap items-center gap-2 border-y bg-(--paper) px-2 py-2"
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
        <B24DropdownMenu :items="documentMenu(editor)">
          <B24Button label="Действия" use-dropdown />
        </B24DropdownMenu>
      </div>
      <B24Card v-if="proposal" class="mt-2" aria-label="Предложение редактора">
        <B24FormField v-if="proposal.device" label="Предложение Qwen">
          <B24Textarea
            :model-value="proposal.text"
            :rows="3"
            class="w-full"
            @update:model-value="updateDeviceProposal"
          />
        </B24FormField>
        <p v-else class="whitespace-pre-wrap" role="status">{{ proposal.text }}</p>
        <p v-if="proposal.device" class="mt-2 text-sm">
          Проверьте смысл и факты перед применением.
        </p>
        <div class="mt-2 flex flex-wrap gap-2">
          <B24Button
            label="Применить предложение"
            color="air-primary"
            :disabled="!proposal.text.trim()"
            @click="applyProposal"
          />
          <B24Button label="Отклонить" @click="proposal = undefined" />
        </div>
      </B24Card>
    </B24Editor>

    <B24Modal
      v-model:open="uploadOpen"
      :title="uploadTarget?.replace ? 'Заменить изображение' : 'Добавить изображение'"
    >
      <template #body>
        <B24FileUpload
          label="Выберите или перетащите изображение"
          description="PNG, JPEG или WebP до 5 МБ"
          :accept="imageMimeTypes"
          :disabled="fileBusy"
          :file-image="false"
          @update:model-value="upload"
        />
        <p v-if="fileBusy" role="status">Подготовка изображения…</p>
        <p v-if="fileError" role="alert">{{ fileError }}</p>
      </template>
    </B24Modal>
    <B24Modal
      v-model:open="deviceOpen"
      title="Qwen на устройстве"
      description="Первый запуск скачает около 429 МБ с Hugging Face. Выделенный текст обрабатывается в этом браузере."
    >
      <template #body>
        <form class="grid gap-3" @submit.prevent="generateProposal">
          <p v-if="deviceProgress" role="status">{{ deviceProgress }}</p>
          <p v-if="deviceError" role="alert">{{ deviceError }}</p>
          <div class="flex flex-wrap gap-2">
            <B24Button
              type="submit"
              label="Запустить Qwen"
              color="air-primary"
              :disabled="deviceBusy"
            />
            <B24Button
              :label="deviceBusy ? 'Отменить запуск' : 'Закрыть'"
              @click="closeDeviceDialog"
            />
          </div>
        </form>
      </template>
    </B24Modal>
    <B24Modal v-model:open="roomOpen" title="Комната редактора">
      <template #body>
        <form class="grid gap-3" @submit.prevent="changeRoom(roomName)">
          <p>
            Откройте одну комнату в двух вкладках этого браузера. Сохраняется последнее изменение.
          </p>
          <B24FormField label="Имя комнаты"
            ><B24Input v-model="roomName" pattern="[a-zA-Z0-9-]{1,48}" maxlength="48" required
          /></B24FormField>
          <div class="flex flex-wrap gap-2">
            <B24Button label="Открыть комнату" type="submit" color="air-primary" />
            <B24Button v-if="room" label="Выйти из комнаты" @click="changeRoom('')" />
          </div>
          <B24FormField v-if="roomLink" label="Ссылка на комнату"
            ><B24Input :model-value="roomLink" readonly class="w-full"
          /></B24FormField>
        </form>
      </template>
    </B24Modal>

    <p role="status">{{ notice }}</p>
  </main>
</template>
