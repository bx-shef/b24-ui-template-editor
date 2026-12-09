import { createHash, timingSafeEqual } from 'node:crypto'
import { createError, type EventHandler } from 'nuxt/server'
import { editorPublicAccess } from './editorLimits'

type EditorEvent = Parameters<EventHandler>[0]

export function editorProvider() {
  const kind = process.env.CHAT_PROVIDER || 'openai'
  return {
    kind,
    apiKey: process.env.CHAT_API_KEY,
    token: process.env.CHAT_OPERATOR_TOKEN,
    model: process.env.CHAT_MODEL,
    open: editorPublicAccess(),
    baseURL: process.env.CHAT_BASE_URL || (kind === 'deepseek' ? 'https://api.deepseek.com/v1' : 'https://api.openai.com/v1')
  }
}

export function editorEnabled() {
  const config = editorProvider()
  return Boolean(config.apiKey && config.model && (config.token || config.open))
}

/** Оператор с кодом идёт без лимитов, посетитель открытого демо (CHAT_PUBLIC_ACCESS=1) — в пределах лимитов. */
export function assertEditorAccess(event: EditorEvent) {
  const config = editorProvider()
  if (!editorEnabled()) throw createError({ status: 503, message: 'ИИ-провайдер не подключён' })
  const hash = (value: string) => createHash('sha256').update(value).digest()
  if (config.token && timingSafeEqual(hash('Bearer ' + config.token), hash(event.req.headers.get('authorization') || ''))) return 'operator' as const
  if (!config.open) throw createError({ status: 401, message: 'Проверьте код доступа к модели' })
  return 'visitor' as const
}

// У DeepSeek мышление включено по умолчанию и входит в max_tokens: без отключения короткий ответ приходит пустым.
export const withoutThinking: typeof fetch = (input, init) => {
  if (typeof init?.body === 'string') {
    try {
      init = { ...init, body: JSON.stringify({ ...JSON.parse(init.body), thinking: { type: 'disabled' } }) }
    } catch {
      // Не JSON — отправляем как есть.
    }
  }
  return fetch(input, init)
}
