import ArrowDownMIcon from '@bitrix24/b24icons-vue/outline/ArrowDownMIcon'
import ArrowTopMIcon from '@bitrix24/b24icons-vue/outline/ArrowTopMIcon'
import BulletedListIcon from '@bitrix24/b24icons-vue/outline/BulletedListIcon'
import CheckListIcon from '@bitrix24/b24icons-vue/outline/CheckListIcon'
import CopyIcon from '@bitrix24/b24icons-vue/outline/CopyIcon'
import DeveloperResourcesIcon from '@bitrix24/b24icons-vue/outline/DeveloperResourcesIcon'
import DownloadIcon from '@bitrix24/b24icons-vue/outline/DownloadIcon'
import DuplicateIcon from '@bitrix24/b24icons-vue/outline/DuplicateIcon'
import NumberedListIcon from '@bitrix24/b24icons-vue/outline/NumberedListIcon'
import QuoteIcon from '@bitrix24/b24icons-vue/outline/QuoteIcon'
import RepeatIcon from '@bitrix24/b24icons-vue/outline/RepeatIcon'
import TextFormatBottomIcon from '@bitrix24/b24icons-vue/outline/TextFormatBottomIcon'
import TextFormatTopIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopIcon'
import TextFormatTopLeftIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopLeftIcon'
import TextFormatTopRightIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopRightIcon'
import TextIcon from '@bitrix24/b24icons-vue/outline/TextIcon'
import TrashcanIcon from '@bitrix24/b24icons-vue/outline/TrashcanIcon'
import UndoIcon from '@bitrix24/b24icons-vue/outline/UndoIcon'
import { upperFirst } from 'scule'
import type { DropdownMenuItem, EditorCustomHandlers } from '@bxshefby/b24ui-nuxt'
import type { Editor, JSONContent } from '@tiptap/vue-3'
import { mapEditorItems } from '@bxshefby/b24ui-nuxt/utils/editor'

const CONVERTIBLE_TYPES = ['paragraph', 'heading', 'bulletList', 'orderedList', 'taskList', 'blockquote', 'codeBlock', 'listItem', 'taskItem']

export function useEditorDragHandle<T extends EditorCustomHandlers>(customHandlers?: T) {
  const selectedNode = ref<{ node: JSONContent | null, pos: number }>()

  const getTypeSpecificItems = (editor: Editor, nodeType: string): DropdownMenuItem[] => {
    const pos = selectedNode.value?.pos

    // Items for convertible block types
    if (CONVERTIBLE_TYPES.includes(nodeType)) {
      return [{
        label: 'Преобразовать',
        icon: RepeatIcon,
        children: [
          { kind: 'paragraph', label: 'Абзац', icon: TextIcon },
          { kind: 'heading', level: 1, label: 'Заголовок 1', icon: TextFormatTopIcon },
          { kind: 'heading', level: 2, label: 'Заголовок 2', icon: TextFormatTopLeftIcon },
          { kind: 'heading', level: 3, label: 'Заголовок 3', icon: TextFormatTopRightIcon },
          { kind: 'heading', level: 4, label: 'Заголовок 4', icon: TextFormatBottomIcon },
          { kind: 'bulletList', label: 'Маркированный список', icon: BulletedListIcon },
          { kind: 'orderedList', label: 'Нумерованный список', icon: NumberedListIcon },
          { kind: 'taskList', label: 'Список задач', icon: CheckListIcon },
          { kind: 'blockquote', label: 'Цитата', icon: QuoteIcon },
          { kind: 'codeBlock', label: 'Блок кода', icon: DeveloperResourcesIcon }
        ]
      }, {
        kind: 'clearFormatting',
        pos,
        label: 'Сбросить форматирование',
        icon: UndoIcon
      }]
    }

    // Items for images
    if (nodeType === 'image') {
      const node = pos !== undefined ? editor.state.doc.nodeAt(pos) : null
      return [{
        label: 'Скачать изображение',
        icon: DownloadIcon,
        to: node?.attrs?.src,
        download: true
      }]
    }

    // Items for tables
    if (nodeType === 'table') {
      return [{
        label: 'Очистить ячейки',
        icon: TrashcanIcon,
        onSelect: () => {
          if (pos === undefined) return
          const tableNode = editor.state.doc.nodeAt(pos)
          if (!tableNode) return

          // Collect all cell ranges first
          const cellRanges: { from: number, to: number }[] = []

          tableNode.descendants((node, nodePos) => {
            if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
              const cellStart = pos + 1 + nodePos + 1 // Position inside the cell
              const cellEnd = cellStart + node.content.size
              if (node.content.size > 0) {
                cellRanges.push({ from: cellStart, to: cellEnd })
              }
            }
            return true
          })

          // Delete in reverse order so positions stay valid
          const { tr } = editor.state
          cellRanges.reverse().forEach(({ from, to }) => {
            tr.delete(from, to)
          })

          editor.view.dispatch(tr)
        }
      }]
    }

    return []
  }

  const getItems = (editor: Editor): DropdownMenuItem[][] => {
    if (!selectedNode.value?.node?.type) {
      return []
    }

    const nodeType = selectedNode.value.node.type
    const typeSpecificItems = getTypeSpecificItems(editor, nodeType)

    return mapEditorItems(editor, [[
      {
        type: 'label',
        label: upperFirst(nodeType)
      },
      ...typeSpecificItems
    ], [
      {
        kind: 'duplicate',
        pos: selectedNode.value?.pos,
        label: 'Дублировать',
        icon: DuplicateIcon
      },
      {
        label: 'Скопировать',
        icon: CopyIcon,
        onSelect: async () => {
          if (!selectedNode.value) return

          const pos = selectedNode.value.pos
          const node = editor.state.doc.nodeAt(pos)
          if (node) {
            await navigator.clipboard.writeText(node.textContent)
          }
        }
      }
    ], [
      {
        kind: 'moveUp',
        pos: selectedNode.value?.pos,
        label: 'Переместить выше',
        icon: ArrowTopMIcon
      },
      {
        kind: 'moveDown',
        pos: selectedNode.value?.pos,
        label: 'Переместить ниже',
        icon: ArrowDownMIcon
      }
    ], [
      {
        kind: 'delete',
        pos: selectedNode.value?.pos,
        label: 'Удалить',
        icon: TrashcanIcon
      }
    ]], customHandlers) as DropdownMenuItem[][]
  }

  const onNodeChange = (event: { node: JSONContent | null, pos: number }) => {
    selectedNode.value = event
  }

  return {
    selectedNode,
    getItems,
    onNodeChange
  }
}
