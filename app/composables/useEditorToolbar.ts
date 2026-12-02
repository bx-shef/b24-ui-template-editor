import ArrowDownSIcon from '@bitrix24/b24icons-vue/outline/ArrowDownSIcon'
import ArrowLeftSIcon from '@bitrix24/b24icons-vue/outline/ArrowLeftSIcon'
import ArrowRightSIcon from '@bitrix24/b24icons-vue/outline/ArrowRightSIcon'
import ArrowTopSIcon from '@bitrix24/b24icons-vue/outline/ArrowTopSIcon'
import BoldIcon from '@bitrix24/b24icons-vue/outline/BoldIcon'
import BulletedListIcon from '@bitrix24/b24icons-vue/outline/BulletedListIcon'
import CheckListIcon from '@bitrix24/b24icons-vue/outline/CheckListIcon'
import ColumnsIcon from '@bitrix24/b24icons-vue/outline/ColumnsIcon'
import CopilotIcon from '@bitrix24/b24icons-vue/outline/CopilotIcon'
import DeveloperResourcesIcon from '@bitrix24/b24icons-vue/outline/DeveloperResourcesIcon'
import DoubleCheckIcon from '@bitrix24/b24icons-vue/outline/DoubleCheckIcon'
import DownloadIcon from '@bitrix24/b24icons-vue/outline/DownloadIcon'
import IdeaLampIcon from '@bitrix24/b24icons-vue/outline/IdeaLampIcon'
import ImageIcon from '@bitrix24/b24icons-vue/outline/ImageIcon'
import ItalicIcon from '@bitrix24/b24icons-vue/outline/ItalicIcon'
import LinkIcon from '@bitrix24/b24icons-vue/outline/LinkIcon'
import NumberedListIcon from '@bitrix24/b24icons-vue/outline/NumberedListIcon'
import QuoteIcon from '@bitrix24/b24icons-vue/outline/QuoteIcon'
import RedoIcon from '@bitrix24/b24icons-vue/outline/RedoIcon'
import RefreshIcon from '@bitrix24/b24icons-vue/outline/RefreshIcon'
import StrikethroughIcon from '@bitrix24/b24icons-vue/outline/StrikethroughIcon'
import TextFormatBottomIcon from '@bitrix24/b24icons-vue/outline/TextFormatBottomIcon'
import TextFormatTopIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopIcon'
import TextFormatTopLeftIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopLeftIcon'
import TextFormatTopRightIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopRightIcon'
import TextIcon from '@bitrix24/b24icons-vue/outline/TextIcon'
import TranslationIcon from '@bitrix24/b24icons-vue/outline/TranslationIcon'
import TrashcanIcon from '@bitrix24/b24icons-vue/outline/TrashcanIcon'
import UnderlineIcon from '@bitrix24/b24icons-vue/outline/UnderlineIcon'
import UndoIcon from '@bitrix24/b24icons-vue/outline/UndoIcon'
import type { EditorToolbarItem, EditorCustomHandlers } from '@bxshefby/b24ui-nuxt'
import type { Editor } from '@tiptap/vue-3'

interface UseEditorToolbarOptions {
  aiLoading?: Ref<boolean | undefined>
}

export function useEditorToolbar<T extends EditorCustomHandlers>(_customHandlers?: T, options: UseEditorToolbarOptions = {}) {
  const { aiLoading } = options

  const toolbarItems: EditorToolbarItem<T>[][] = [[{
    kind: 'undo',
    icon: UndoIcon,
    tooltip: { text: 'Отменить' }
  }, {
    kind: 'redo',
    icon: RedoIcon,
    tooltip: { text: 'Повторить' }
  }], [{
    kind: 'imageUpload',
    label: 'Добавить',
    icon: ImageIcon,
    tooltip: { text: 'Добавить изображение' }
  }]]

  const bubbleToolbarItems = computed(() => [[{
    icon: CopilotIcon,
    label: 'Улучшить',
    activeColor: 'air-tertiary-no-accent',

    loading: aiLoading?.value,
    content: {
      align: 'start'
    },
    items: [{
      kind: 'aiFix',
      label: 'Исправить ошибки',
      icon: DoubleCheckIcon
    }, {
      kind: 'aiExtend',
      label: 'Дополнить',
      icon: ArrowDownSIcon
    }, {
      kind: 'aiReduce',
      label: 'Сократить',
      icon: ArrowTopSIcon
    }, {
      kind: 'aiSimplify',
      label: 'Упростить',
      icon: IdeaLampIcon
    }, {
      kind: 'aiContinue',
      label: 'Продолжить предложение',
      icon: TextIcon
    }, {
      kind: 'aiSummarize',
      label: 'Подвести итог',
      icon: BulletedListIcon
    }, {
      label: 'Перевести',
      icon: TranslationIcon,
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
      icon: TextIcon
    }, {
      kind: 'heading',
      level: 1,
      label: 'Заголовок 1',
      icon: TextFormatTopIcon
    }, {
      kind: 'heading',
      level: 2,
      label: 'Заголовок 2',
      icon: TextFormatTopLeftIcon
    }, {
      kind: 'heading',
      level: 3,
      label: 'Заголовок 3',
      icon: TextFormatTopRightIcon
    }, {
      kind: 'heading',
      level: 4,
      label: 'Заголовок 4',
      icon: TextFormatBottomIcon
    }, {
      kind: 'bulletList',
      label: 'Маркированный список',
      icon: BulletedListIcon
    }, {
      kind: 'orderedList',
      label: 'Нумерованный список',
      icon: NumberedListIcon
    }, {
      kind: 'taskList',
      label: 'Список задач',
      icon: CheckListIcon
    }, {
      kind: 'blockquote',
      label: 'Цитата',
      icon: QuoteIcon
    }, {
      kind: 'codeBlock',
      label: 'Блок кода',
      icon: DeveloperResourcesIcon
    }]
  }], [{
    kind: 'mark',
    mark: 'bold',
    icon: BoldIcon,
    tooltip: { text: 'Полужирный' }
  }, {
    kind: 'mark',
    mark: 'italic',
    icon: ItalicIcon,
    tooltip: { text: 'Курсив' }
  }, {
    kind: 'mark',
    mark: 'underline',
    icon: UnderlineIcon,
    tooltip: { text: 'Подчёркивание' }
  }, {
    kind: 'mark',
    mark: 'strike',
    icon: StrikethroughIcon,
    tooltip: { text: 'Зачёркивание' }
  }, {
    kind: 'mark',
    mark: 'code',
    icon: DeveloperResourcesIcon,
    tooltip: { text: 'Код' }
  }], [{
    slot: 'link' as const,
    icon: LinkIcon
  }, {
    kind: 'imageUpload',
    icon: ImageIcon,
    tooltip: { text: 'Изображение' }
  }]] satisfies EditorToolbarItem<T>[][])

  const getImageToolbarItems = (editor: Editor): EditorToolbarItem<T>[][] => {
    const node = editor.state.doc.nodeAt(editor.state.selection.from)

    return [[{
      icon: DownloadIcon,
      to: node?.attrs?.src,
      download: true,
      tooltip: { text: 'Скачать' }
    }, {
      icon: RefreshIcon,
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
      icon: TrashcanIcon,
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
      icon: ArrowTopSIcon,
      tooltip: { text: 'Добавить строку выше' },
      onClick: () => {
        editor.chain().focus().addRowBefore().run()
      }
    }, {
      icon: ArrowDownSIcon,
      tooltip: { text: 'Добавить строку ниже' },
      onClick: () => {
        editor.chain().focus().addRowAfter().run()
      }
    }, {
      icon: ArrowLeftSIcon,
      tooltip: { text: 'Добавить столбец слева' },
      onClick: () => {
        editor.chain().focus().addColumnBefore().run()
      }
    }, {
      icon: ArrowRightSIcon,
      tooltip: { text: 'Добавить столбец справа' },
      onClick: () => {
        editor.chain().focus().addColumnAfter().run()
      }
    }], [{
      icon: BulletedListIcon,
      tooltip: { text: 'Удалить строку' },
      onClick: () => {
        editor.chain().focus().deleteRow().run()
      }
    }, {
      icon: ColumnsIcon,
      tooltip: { text: 'Удалить столбец' },
      onClick: () => {
        editor.chain().focus().deleteColumn().run()
      }
    }], [{
      icon: TrashcanIcon,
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
