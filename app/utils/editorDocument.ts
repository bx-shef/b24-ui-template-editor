import Image from '@tiptap/extension-image'

export const imageMimeTypes = 'image/png,image/jpeg,image/webp'
const dataImage = /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+=*$/i

export const DocumentImage = Image.extend({
  parseHTML() {
    return [
      {
        tag: 'img[src]',
        getAttrs: (element) => {
          const src = (element as HTMLElement).getAttribute('src') ?? ''
          return dataImage.test(src) ? null : false
        }
      }
    ]
  }
})

export async function localImage(file: File) {
  if (!imageMimeTypes.split(',').includes(file.type) || file.size > 5 * 1024 * 1024)
    throw new Error('Выберите PNG, JPEG или WebP до 5 МБ.')
  const image = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 1280 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Не удалось подготовить изображение.')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const src = canvas.toDataURL('image/webp', 0.82)
    if (src.length > 800_000 || !dataImage.test(src))
      throw new Error('Уменьшите размер изображения.')
    return { src, alt: file.name.slice(0, 120) }
  } finally {
    image.close()
  }
}

export const emojis = [
  { name: 'check', emoji: '✅', shortcodes: ['check', 'готово'], tags: ['готово'] },
  { name: 'note', emoji: '📝', shortcodes: ['note', 'заметка'], tags: ['заметка'] },
  { name: 'calendar', emoji: '📅', shortcodes: ['calendar', 'дата'], tags: ['срок'] },
  { name: 'folder', emoji: '📁', shortcodes: ['folder', 'папка'], tags: ['документы'] },
  { name: 'question', emoji: '❓', shortcodes: ['question', 'вопрос'], tags: ['вопрос'] }
]

export const textActions = [
  { value: 'continue', label: 'Продолжить текст' },
  { value: 'fix', label: 'Исправить оформление' },
  { value: 'expand', label: 'Добавить следующий шаг' },
  { value: 'shorten', label: 'Сократить' },
  { value: 'simplify', label: 'Упростить формулировки' },
  { value: 'summary', label: 'Краткое резюме' }
] as const
export type TextAction = (typeof textActions)[number]['value']

function revise(text: string) {
  return text
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ +([,.!?;:])/g, '$1')
    .replace(/([,.!?;:])(?=[А-Яа-яЁё])/g, '$1 ')
    .replace(
      /(^|[.!?]\s+|\n)([а-яёa-z])/g,
      (_, prefix: string, letter: string) => prefix + letter.toLocaleUpperCase('ru')
    )
    .trim()
}

function nextStep(text: string) {
  if (/договор|соглашени|поставк/i.test(text))
    return 'Сверить условия и сроки по договору, затем направить доверителю расчёт.'
  if (/жалоб|претензи|спор|ремонт/i.test(text))
    return 'Зафиксировать замечания, проверить подтверждающие материалы и согласовать срок ответа.'
  if (/документ|материал|акт/i.test(text))
    return 'Собрать недостающие документы и согласовать дату следующей встречи.'
  if (/встреч|срок|звон/i.test(text))
    return 'Подтвердить дату следующей встречи и назначить ответственного за напоминание.'
  return 'Уточнить недостающие сведения, назначить ответственного и согласовать срок следующего шага.'
}

export function proposeText(action: TextAction, text: string) {
  const clean = revise(text)
  const sentences =
    clean
      .match(/[^.!?\n]+[.!?]?/g)
      ?.map((sentence) => sentence.trim())
      .filter(Boolean) ?? []
  const simple = clean
    .replace(/в целях/gi, 'чтобы')
    .replace(/в настоящий момент/gi, 'сейчас')
    .replace(/осуществить проверку/gi, 'проверить')
    .replace(/осуществить подготовку/gi, 'подготовить')
    .replace(/в случае если/gi, 'если')
  switch (action) {
    case 'continue':
      return nextStep(clean)
    case 'fix':
      return clean
    case 'expand':
      return `${clean}\n${nextStep(clean)}`
    case 'shorten':
      return sentences.length > 1
        ? sentences[0]!
        : revise(simple.replace(/\b(?:очень|фактически)\s+/gi, ''))
    case 'simplify':
      return revise(simple)
    case 'summary':
      return clean
        .split('\n')
        .filter(Boolean)
        .slice(0, 3)
        .map((paragraph) => paragraph.match(/^[^.!?]+[.!?]?/)?.[0] ?? paragraph)
        .join('\n')
  }
}
