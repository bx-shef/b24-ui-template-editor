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
        icon: 'i-bx24-outline-repeat',
        children: [
          { kind: 'paragraph', label: 'Абзац', icon: 'i-bx24-outline-text' },
          { kind: 'heading', level: 1, label: 'Заголовок 1', icon: 'i-bx24-outline-text-format-top' },
          { kind: 'heading', level: 2, label: 'Заголовок 2', icon: 'i-bx24-outline-text-format-top-left' },
          { kind: 'heading', level: 3, label: 'Заголовок 3', icon: 'i-bx24-outline-text-format-top-right' },
          { kind: 'heading', level: 4, label: 'Заголовок 4', icon: 'i-bx24-outline-text-format-bottom' },
          { kind: 'bulletList', label: 'Маркированный список', icon: 'i-bx24-outline-bulleted-list' },
          { kind: 'orderedList', label: 'Нумерованный список', icon: 'i-bx24-outline-numbered-list' },
          { kind: 'taskList', label: 'Список задач', icon: 'i-bx24-outline-check-list' },
          { kind: 'blockquote', label: 'Цитата', icon: 'i-bx24-outline-quote' },
          { kind: 'codeBlock', label: 'Блок кода', icon: 'i-bx24-outline-developer-resources' }
        ]
      }, {
        kind: 'clearFormatting',
        pos,
        label: 'Сбросить форматирование',
        icon: 'i-bx24-outline-undo'
      }]
    }

    // Items for images
    if (nodeType === 'image') {
      const node = pos !== undefined ? editor.state.doc.nodeAt(pos) : null
      return [{
        label: 'Скачать изображение',
        icon: 'i-bx24-outline-download',
        to: node?.attrs?.src,
        download: true
      }]
    }

    // Items for tables
    if (nodeType === 'table') {
      return [{
        label: 'Очистить ячейки',
        icon: 'i-bx24-outline-trashcan',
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
        icon: 'i-bx24-outline-duplicate'
      },
      {
        label: 'Скопировать',
        icon: 'i-bx24-outline-copy',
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
        icon: 'i-bx24-outline-arrow-top-m'
      },
      {
        kind: 'moveDown',
        pos: selectedNode.value?.pos,
        label: 'Переместить ниже',
        icon: 'i-bx24-outline-arrow-down-m'
      }
    ], [
      {
        kind: 'delete',
        pos: selectedNode.value?.pos,
        label: 'Удалить',
        icon: 'i-bx24-outline-trashcan'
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
