import type { EditorToolbarItem, EditorCustomHandlers } from '@bxshefby/b24ui-nuxt'
import type { Editor } from '@tiptap/vue-3'

interface UseEditorToolbarOptions {
  aiLoading?: Ref<boolean | undefined>
}

export function useEditorToolbar<T extends EditorCustomHandlers>(_customHandlers?: T, options: UseEditorToolbarOptions = {}) {
  const { aiLoading } = options

  const toolbarItems: EditorToolbarItem<T>[][] = [[{
    kind: 'undo',
    icon: 'i-bx24-outline-undo',
    tooltip: { text: 'Отменить' }
  }, {
    kind: 'redo',
    icon: 'i-bx24-outline-redo',
    tooltip: { text: 'Повторить' }
  }], [{
    kind: 'imageUpload',
    label: 'Добавить',
    icon: 'i-bx24-outline-image',
    tooltip: { text: 'Добавить изображение' }
  }]]

  const bubbleToolbarItems = computed(() => [[{
    icon: 'i-bx24-outline-copilot',
    label: 'Улучшить',
    activeColor: 'air-tertiary-no-accent',

    loading: aiLoading?.value,
    content: {
      align: 'start'
    },
    items: [{
      kind: 'aiFix',
      label: 'Исправить ошибки',
      icon: 'i-bx24-outline-double-check'
    }, {
      kind: 'aiExtend',
      label: 'Дополнить',
      icon: 'i-bx24-outline-arrow-down-s'
    }, {
      kind: 'aiReduce',
      label: 'Сократить',
      icon: 'i-bx24-outline-arrow-top-s'
    }, {
      kind: 'aiSimplify',
      label: 'Упростить',
      icon: 'i-bx24-outline-idea-lamp'
    }, {
      kind: 'aiContinue',
      label: 'Продолжить предложение',
      icon: 'i-bx24-outline-text'
    }, {
      kind: 'aiSummarize',
      label: 'Подвести итог',
      icon: 'i-bx24-outline-bulleted-list'
    }, {
      label: 'Перевести',
      icon: 'i-bx24-outline-translation',
      children: [{
        kind: 'aiTranslate',
        language: 'English',
        label: 'Английский'
      }, {
        kind: 'aiTranslate',
        language: 'French',
        label: 'Французский'
      }, {
        kind: 'aiTranslate',
        language: 'Spanish',
        label: 'Испанский'
      }, {
        kind: 'aiTranslate',
        language: 'German',
        label: 'Немецкий'
      }]
    }]
  }], [{
    label: 'Преобразовать',
    activeColor: 'air-tertiary-no-accent',

    tooltip: { text: 'Преобразовать' },
    content: {
      align: 'start'
    },
    b24ui: {
      label: 'text-xs'
    },
    items: [{
      type: 'label',
      label: 'Преобразовать'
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
      kind: 'heading',
      level: 4,
      label: 'Заголовок 4',
      icon: 'i-bx24-outline-text-format-bottom'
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
    }]
  }], [{
    kind: 'mark',
    mark: 'bold',
    icon: 'i-bx24-outline-bold',
    tooltip: { text: 'Полужирный' }
  }, {
    kind: 'mark',
    mark: 'italic',
    icon: 'i-bx24-outline-italic',
    tooltip: { text: 'Курсив' }
  }, {
    kind: 'mark',
    mark: 'underline',
    icon: 'i-bx24-outline-underline',
    tooltip: { text: 'Подчёркивание' }
  }, {
    kind: 'mark',
    mark: 'strike',
    icon: 'i-bx24-outline-strikethrough',
    tooltip: { text: 'Зачёркивание' }
  }, {
    kind: 'mark',
    mark: 'code',
    icon: 'i-bx24-outline-developer-resources',
    tooltip: { text: 'Код' }
  }], [{
    slot: 'link' as const,
    icon: 'i-bx24-outline-link'
  }, {
    kind: 'imageUpload',
    icon: 'i-bx24-outline-image',
    tooltip: { text: 'Изображение' }
  }]] satisfies EditorToolbarItem<T>[][])

  const getImageToolbarItems = (editor: Editor): EditorToolbarItem<T>[][] => {
    const node = editor.state.doc.nodeAt(editor.state.selection.from)

    return [[{
      icon: 'i-bx24-outline-download',
      to: node?.attrs?.src,
      download: true,
      tooltip: { text: 'Скачать' }
    }, {
      icon: 'i-bx24-outline-refresh',
      tooltip: { text: 'Заменить' },
      onClick: () => {
        const { state } = editor
        const { selection } = state

        const pos = selection.from
        const node = state.doc.nodeAt(pos)

        if (node && node.type.name === 'image') {
          editor.chain().focus().deleteRange({ from: pos, to: pos + node.nodeSize }).insertContentAt(pos, { type: 'imageUpload' }).run()
        }
      }
    }], [{
      icon: 'i-bx24-outline-trashcan',
      tooltip: { text: 'Удалить' },
      onClick: () => {
        const { state } = editor
        const { selection } = state

        const pos = selection.from
        const node = state.doc.nodeAt(pos)

        if (node && node.type.name === 'image') {
          editor.chain().focus().deleteRange({ from: pos, to: pos + node.nodeSize }).run()
        }
      }
    }]]
  }

  const getTableToolbarItems = (editor: Editor): EditorToolbarItem<T>[][] => {
    return [[{
      icon: 'i-bx24-outline-arrow-top-s',
      tooltip: { text: 'Добавить строку выше' },
      onClick: () => {
        editor.chain().focus().addRowBefore().run()
      }
    }, {
      icon: 'i-bx24-outline-arrow-down-s',
      tooltip: { text: 'Добавить строку ниже' },
      onClick: () => {
        editor.chain().focus().addRowAfter().run()
      }
    }, {
      icon: 'i-bx24-outline-arrow-left-s',
      tooltip: { text: 'Добавить столбец слева' },
      onClick: () => {
        editor.chain().focus().addColumnBefore().run()
      }
    }, {
      icon: 'i-bx24-outline-arrow-right-s',
      tooltip: { text: 'Добавить столбец справа' },
      onClick: () => {
        editor.chain().focus().addColumnAfter().run()
      }
    }], [{
      icon: 'i-bx24-outline-bulleted-list',
      tooltip: { text: 'Удалить строку' },
      onClick: () => {
        editor.chain().focus().deleteRow().run()
      }
    }, {
      icon: 'i-bx24-outline-columns',
      tooltip: { text: 'Удалить столбец' },
      onClick: () => {
        editor.chain().focus().deleteColumn().run()
      }
    }], [{
      icon: 'i-bx24-outline-trashcan',
      tooltip: { text: 'Удалить таблицу' },
      onClick: () => {
        editor.chain().focus().deleteTable().run()
      }
    }]]
  }

  return {
    toolbarItems,
    bubbleToolbarItems,
    getImageToolbarItems,
    getTableToolbarItems
  }
}
