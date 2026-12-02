import BulletedListIcon from '@bitrix24/b24icons-vue/outline/BulletedListIcon'
import CheckListIcon from '@bitrix24/b24icons-vue/outline/CheckListIcon'
import ColumnsIcon from '@bitrix24/b24icons-vue/outline/ColumnsIcon'
import CopilotIcon from '@bitrix24/b24icons-vue/outline/CopilotIcon'
import DeveloperResourcesIcon from '@bitrix24/b24icons-vue/outline/DeveloperResourcesIcon'
import ImageIcon from '@bitrix24/b24icons-vue/outline/ImageIcon'
import MentionIcon from '@bitrix24/b24icons-vue/outline/MentionIcon'
import MinusMIcon from '@bitrix24/b24icons-vue/outline/MinusMIcon'
import NumberedListIcon from '@bitrix24/b24icons-vue/outline/NumberedListIcon'
import QuoteIcon from '@bitrix24/b24icons-vue/outline/QuoteIcon'
import SmileIcon from '@bitrix24/b24icons-vue/outline/SmileIcon'
import TextFormatTopIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopIcon'
import TextFormatTopLeftIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopLeftIcon'
import TextFormatTopRightIcon from '@bitrix24/b24icons-vue/outline/TextFormatTopRightIcon'
import TextIcon from '@bitrix24/b24icons-vue/outline/TextIcon'
import type { EditorSuggestionMenuItem, EditorCustomHandlers } from '@bxshefby/b24ui-nuxt'

export function useEditorSuggestions<T extends EditorCustomHandlers>(_customHandlers?: T) {
  const items = [[{
    type: 'label',
    label: 'ИИ'
  }, {
    kind: 'aiContinue',
    label: 'Продолжить текст',
    icon: CopilotIcon
  }], [{
    type: 'label',
    label: 'Стиль'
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
  }], [{
    type: 'label',
    label: 'Вставка'
  }, {
    kind: 'mention',
    label: 'Упоминание',
    icon: MentionIcon
  }, {
    kind: 'emoji',
    label: 'Эмодзи',
    icon: SmileIcon
  }, {
    kind: 'imageUpload',
    label: 'Изображение',
    icon: ImageIcon
  }, {
    kind: 'table',
    label: 'Таблица',
    icon: ColumnsIcon
  }, {
    kind: 'horizontalRule',
    label: 'Разделитель',
    icon: MinusMIcon
  }]] satisfies EditorSuggestionMenuItem<T>[][]

  return {
    items
  }
}
