<script setup lang="ts">
import initialDocument from '~/assets/document.md?raw'
import type { EditorCustomHandlers } from '@bxshefby/b24ui-nuxt'
import type { Editor } from '@tiptap/core'
import { TaskList, TaskItem } from '@tiptap/extension-list'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import { TableKit } from '@tiptap/extension-table'
import { CellSelection } from '@tiptap/pm/tables'
import { CodeBlockShiki } from 'tiptap-extension-code-block-shiki'
import { ImageUpload } from '~/components/editor/ImageUploadExtension'
import TaskItemNode from '~/components/editor/TaskItemNode.vue'

const route = useRoute()
const runtimeConfig = useRuntimeConfig()

const room = computed(() => typeof route.query.room === 'string' ? route.query.room : undefined)

const user = useState('user', () => ({
  name: getRandomName(),
  color: getRandomColor()
}))


// Leave room for the two-row mobile header when the toolbar flips above the selection.
const bubbleOptions = {
  placement: 'bottom' as const,
  flip: { padding: { top: 80, right: 8, bottom: 16, left: 8 } }
}

const editorRef = useTemplateRef('editorRef')

const { extension: Completion, handlers: aiHandlers, isLoading: aiLoading, consentOpen, confirmConsent, restoreFocus } = useEditorCompletion(editorRef)

const {
  enabled: collaborationEnabled,
  ready: collaborationReady,
  isConnected,
  initializeDocument,
  extensions: collaborationExtensions,
  connectedUsers
} = useEditorCollaboration({
  room: room.value,
  host: runtimeConfig.public.partykitHost,
  user: {
    name: user.value.name,
    color: COLORS[user.value.color]!
  }
})

// Custom handlers for editor (merged with AI handlers)
const customHandlers = {
  imageUpload: {
    canExecute: (editor: Editor) => editor.can().insertContent({ type: 'imageUpload' }),
    execute: (editor: Editor) => editor.chain().focus().insertContent({ type: 'imageUpload' }),
    isActive: (editor: Editor) => editor.isActive('imageUpload'),
    isDisabled: undefined
  },
  table: {
    canExecute: (editor: Editor) => editor.can().insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
    execute: (editor: Editor) => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
    isActive: (editor: Editor) => editor.isActive('table'),
    isDisabled: undefined
  },
  ...aiHandlers
} satisfies EditorCustomHandlers

const { items: emojiItems, extension: Emoji } = useEditorEmojis()
const { items: mentionItems } = useEditorMentions(connectedUsers)
const { items: suggestionItems } = useEditorSuggestions(customHandlers)
const { getItems: getDragHandleItems, onNodeChange } = useEditorDragHandle(customHandlers)
const { toolbarItems, bubbleToolbarItems, getImageToolbarItems, getTableToolbarItems } = useEditorToolbar(customHandlers, { aiLoading })

// Default content - only used when Y.js document is empty
const content = ref(initialDocument)
const draftKey = 'b24-editor:personal-draft:v1'
const draftReady = ref(false)
const draftSaved = ref(false)

// Restore before TipTap mounts so loading the draft is not an undoable edit.
onBeforeMount(() => {
  if (room.value || collaborationEnabled) return
  try {
    const saved = window.localStorage.getItem(draftKey)
    if (saved !== null) {
      content.value = saved
      draftSaved.value = true
    }
  } catch {
    draftSaved.value = false
  } finally {
    draftReady.value = true
  }
})

watch(() => editorRef.value?.editor, editor => {
  if (collaborationEnabled && editor) initializeDocument(editor, content.value)
}, { flush: 'post' })

// TipTap hides the drag handle until mouse movement. Anchor keyboard actions
// at the caret instead, without depending on the last hovered block.
const keyboardAnchor = shallowRef<{ left: string, top: string }>()
let restoreSelection: (() => void) | undefined

function onBlockShortcut(_view: unknown, event: KeyboardEvent) {
  if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return false
  const editor = editorRef.value?.editor
  if (!editor || event.isComposing) return false

  const { $from } = editor.state.selection
  const pos = $from.depth ? $from.before(1) : $from.pos
  const node = editor.state.doc.nodeAt(pos)
  if (!node) return false

  const { left, bottom } = editor.view.coordsAtPos($from.pos)
  onNodeChange({ node: node.toJSON(), pos })
  const { selection, doc } = editor.state
  restoreSelection = () => {
    if (!editor.isDestroyed && editor.state.doc === doc) {
      editor.view.dispatch(editor.state.tr.setSelection(selection))
      // Only restore focus if the original selection still belongs to this document.
      requestAnimationFrame(() => {
        if (!editor.isDestroyed && editor.state.doc === doc && document.activeElement === document.body) {
          editor.view.focus()
        }
      })
    }
  }
  editor.chain().setNodeSelection(pos).setMeta('lockDragHandle', true).run()
  keyboardAnchor.value = { left: left + 'px', top: bottom + 'px' }
  return true
}

function closeKeyboardMenu() {
  if (!keyboardAnchor.value) return
  keyboardAnchor.value = undefined
  restoreSelection?.()
  restoreSelection = undefined
  const editor = editorRef.value?.editor
  editor?.chain().setMeta('lockDragHandle', false).run()
}

function onUpdate(value: string) {
  // Block actions target an offset. Invalidate it if a collaborator edits the document.
  closeKeyboardMenu()
  if (!collaborationEnabled) {
    content.value = value
    if (!draftReady.value || room.value) return
    try {
      window.localStorage.setItem(draftKey, value)
      draftSaved.value = true
    } catch {
      draftSaved.value = false
    }
  }
}

const extensions = computed(() => [
  CodeBlockShiki.configure({
    defaultTheme: 'material-theme',
    themes: {
      light: 'github-light-high-contrast',
      dark: 'github-dark-high-contrast'
    }
  }),
  Completion,
  Emoji,
  ImageUpload,
  TableKit,
  TaskList,
  TaskItem.extend({
    addNodeView() {
      return VueNodeViewRenderer(TaskItemNode)
    }
  }),
  ...collaborationExtensions.value
])
</script>

<template>
  <div v-if="room && (!collaborationEnabled || !collaborationReady)">
    <AppHeader />
    <B24Container class="py-12">
      <h1 class="text-2xl font-bold">Совместный документ</h1>
      <p class="my-4" role="status">
        {{ collaborationEnabled ? 'Соединяемся с сервером комнаты…' : 'Владелец этого редактора пока не подключил сервер совместных документов.' }}
      </p>
      <B24Button to="/" label="Открыть личный редактор" color="air-primary" />
    </B24Container>
  </div>
  <B24Editor
    v-else
    ref="editorRef"
    v-slot="{ editor, handlers }"
    :model-value="collaborationEnabled ? undefined : content"
    content-type="markdown"
    :editor-props="{ attributes: { 'aria-label': 'Текст документа', 'aria-keyshortcuts': 'Shift+F10' }, handleKeyDown: onBlockShortcut }"
    :extensions="extensions"
    :starter-kit="collaborationEnabled ? { undoRedo: false } : undefined"
    :handlers="customHandlers"
    autofocus
    placeholder="Начните писать или введите / для выбора команды…"
    class="min-h-screen"
    :b24ui="{
      base: 'p-4 sm:p-14',
      content: 'max-w-4xl mx-auto'
    }"
    @update:model-value="onUpdate"
  >
    <AppHeader>
      <span v-if="draftSaved && !room" class="sr-only" role="status">Черновик сохранён в этом браузере</span>
      <span v-if="collaborationEnabled && !isConnected" role="status" class="text-sm">Восстанавливаем связь…</span>
      <EditorCollaborationUsers :users="connectedUsers" />

      <B24EditorToolbar
        :editor="editor"
        :items="toolbarItems"
      />
    </AppHeader>

    <B24EditorToolbar
      :editor="editor"
      :items="bubbleToolbarItems"
      layout="bubble"
      :options="bubbleOptions"
      :should-show="({ editor, view, state }: any) => {
        if (editor.isActive('imageUpload') || editor.isActive('image') || state.selection instanceof CellSelection) {
          return false
        }
        const { selection } = state
        return view.hasFocus() && !selection.empty
      }"
    >
      <template #link>
        <EditorLinkPopover :editor="editor" />
      </template>
    </B24EditorToolbar>

    <B24EditorToolbar
      :editor="editor"
      :items="getImageToolbarItems(editor)"
      layout="bubble"
      :options="bubbleOptions"
      :should-show="({ editor, view }: any) => {
        return editor.isActive('image') && view.hasFocus()
      }"
    />

    <B24EditorToolbar
      :editor="editor"
      :items="getTableToolbarItems(editor)"
      layout="bubble"
      :options="bubbleOptions"
      :should-show="({ editor, view }: any) => {
        return editor.state.selection instanceof CellSelection && view.hasFocus()
      }"
    />

    <B24EditorEmojiMenu
      :editor="editor"
      :items="emojiItems"
    />

    <B24EditorMentionMenu
      :editor="editor"
      :items="mentionItems"
    />

    <B24EditorSuggestionMenu
      :editor="editor"
      :items="suggestionItems"
      :b24ui="{
        itemLeadingIcon: 'text-(--ui-color-base-1)',
        viewport: 'max-h-[min(24rem,45dvh)]'
      }"
    />

    <div class="contents">
      <B24DropdownMenu
        v-if="keyboardAnchor"
        default-open
        :modal="false"
        :items="getDragHandleItems(editor)"
        :content="{ align: 'start', onEscapeKeyDown: () => editor.commands.focus() }"
        @update:open="!$event && closeKeyboardMenu()"
      >
        <button type="button" tabindex="-1" class="fixed size-px" :style="keyboardAnchor" aria-label="Действия с текущим блоком" />
      </B24DropdownMenu>
    </div>

    <B24EditorDragHandle
      v-slot="{ b24ui, onClick }"
      :editor="editor"
      @node-change="onNodeChange"
    >
      <B24Button
        aria-label="Добавить блок"
        icon="i-bx24-outline-plus-l"
        color="air-tertiary-no-accent"

        size="sm"
        :class="b24ui.handle()"
        @click="(e: MouseEvent) => {
          e.stopPropagation()
          const node = onClick()

          handlers.suggestion?.execute(editor, { pos: node?.pos }).run()
        }"
      />

      <B24DropdownMenu
        v-slot="{ open }"
        :modal="false"
        :items="getDragHandleItems(editor)"
        :content="{ side: 'left' }"
        :b24ui="{ content: 'w-48', label: 'text-xs' }"
        @update:open="editor.chain().setMeta('lockDragHandle', $event).run()"
      >
        <B24Button
          color="air-tertiary-no-accent"
          size="sm"
          icon="i-bx24-outline-drag-l"
          aria-label="Действия с блоком"
          :active="open"
          :class="b24ui.handle()"
          @keydown.capture.enter.space.down="!open && onClick()"
        />
      </B24DropdownMenu>
    </B24EditorDragHandle>

    <B24Modal
      v-model:open="consentOpen"
      title="Передать текст модели?"
      :confirm="{
        layout: 'illustrated',
        actions: [
          { key: 'confirm', label: 'Разрешить и продолжить' },
          { key: 'cancel', label: 'Отмена' }
        ]
      }"
      @confirm="confirmConsent"
      @after:leave="restoreFocus"
    >
      <template #illustration>
        <B24Icon name="i-bx24-outline-edit-l" class="size-16 text-primary" aria-hidden="true" />
      </template>
      <template #body>
        <ul class="flex flex-col gap-4">
          <B24PageFeature
            as="li"
            icon="i-bx24-outline-edit-l"
            title="Какой текст уйдёт"
            description="Для правки — выделение, для продолжения и автодополнения — до 2000 символов перед курсором."
          />
          <B24PageFeature
            as="li"
            icon="i-bx24-outline-earth"
            title="Кто получит текст"
            description="Внешний ИИ-провайдер, подключённый к редактору. После согласия запросы также отправляются при наборе."
          />
          <B24PageFeature
            as="li"
            icon="i-bx24-outline-circle-check"
            title="Как изменится документ"
            description="Правка заменит выделение, продолжение добавится в текст. Подсказку можно отклонить."
          />
        </ul>
      </template>
      <template #finePrint>
        Разрешение действует до перезагрузки страницы. Не вводите конфиденциальные данные.
      </template>
    </B24Modal>
  </B24Editor>
</template>
