import type { EditorSuggestionMenuItem, EditorCustomHandlers } from '@bxshefby/b24ui-nuxt'

export function useEditorSuggestions<T extends EditorCustomHandlers>(_customHandlers?: T) {
  const items = [[{
    type: 'label',
    label: 'ИИ'
  }, {
    kind: 'aiContinue',
    label: 'Продолжить текст',
    icon: 'i-bx24-outline-ai-stars'
  }], [{
    type: 'label',
    label: 'Стиль'
  }, {
    kind: 'paragraph',
    label: 'Абзац',
    icon: 'i-bx24-outline-text'
  }, {
    kind: 'heading',
    level: 1,
    label: 'Заголовок 1',
    icon: 'i-bx24-editor-header'
  }, {
    kind: 'heading',
    level: 2,
    label: 'Заголовок 2',
    icon: 'i-bx24-editor-header-2'
  }, {
    kind: 'heading',
    level: 3,
    label: 'Заголовок 3',
    icon: 'i-bx24-editor-header-3'
  }, {
    kind: 'bulletList',
    label: 'Маркированный список',
    icon: 'i-bx24-outline-bulleted-list'
  }, {
    kind: 'orderedList',
    label: 'Нумерованный список',
    icon: 'i-bx24-outline-numbered-list'
  }, {
    kind: 'taskList',
    label: 'Список задач',
    icon: 'i-bx24-outline-check-list'
  }, {
    kind: 'blockquote',
    label: 'Цитата',
    icon: 'i-bx24-outline-quote'
  }, {
    kind: 'codeBlock',
    label: 'Блок кода',
    icon: 'i-bx24-editor-enclose-text-in-code-tag'
  }], [{
    type: 'label',
    label: 'Вставка'
  }, {
    kind: 'mention',
    label: 'Упоминание',
    icon: 'i-bx24-outline-mention'
  }, {
    kind: 'emoji',
    label: 'Эмодзи',
    icon: 'i-bx24-editor-insert-emoji'
  }, {
    kind: 'imageUpload',
    label: 'Изображение',
    icon: 'i-bx24-outline-image'
  }, {
    kind: 'table',
    label: 'Таблица',
    icon: 'i-bx24-editor-table-editor'
  }, {
    kind: 'horizontalRule',
    label: 'Разделитель',
    icon: 'i-bx24-editor-hr'
  }]] satisfies EditorSuggestionMenuItem<T>[][]

  return {
    items
  }
}
