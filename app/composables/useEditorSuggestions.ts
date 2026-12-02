import type { EditorSuggestionMenuItem, EditorCustomHandlers } from '@bxshefby/b24ui-nuxt'

export function useEditorSuggestions<T extends EditorCustomHandlers>(_customHandlers?: T) {
  const items = [[{
    type: 'label',
    label: 'ИИ'
  }, {
    kind: 'aiContinue',
    label: 'Продолжить текст',
    icon: 'i-bx24-outline-copilot'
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
    icon: 'i-bx24-outline-text-format-top'
  }, {
    kind: 'heading',
    level: 2,
    label: 'Заголовок 2',
    icon: 'i-bx24-outline-text-format-top-left'
  }, {
    kind: 'heading',
    level: 3,
    label: 'Заголовок 3',
    icon: 'i-bx24-outline-text-format-top-right'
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
    icon: 'i-bx24-outline-developer-resources'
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
    icon: 'i-bx24-outline-smile'
  }, {
    kind: 'imageUpload',
    label: 'Изображение',
    icon: 'i-bx24-outline-image'
  }, {
    kind: 'table',
    label: 'Таблица',
    icon: 'i-bx24-outline-columns'
  }, {
    kind: 'horizontalRule',
    label: 'Разделитель',
    icon: 'i-bx24-outline-minus-m'
  }]] satisfies EditorSuggestionMenuItem<T>[][]

  return {
    items
  }
}
