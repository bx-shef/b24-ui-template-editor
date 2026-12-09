import { createError, type EventHandler } from 'nuxt/server'

type EditorEvent = Parameters<EventHandler>[0]

function number(name: string, fallback: number) {
  const value = Number(process.env[name])
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback
}

/** Открытое демо: действия с ИИ без кода доступа, но в пределах лимитов ниже. */
export function editorPublicAccess() {
  return /^(1|true|yes)$/i.test(process.env.CHAT_PUBLIC_ACCESS || '')
}

export function editorLimits() {
  return {
    visitorPerHour: number('CHAT_LIMIT_VISITOR_PER_HOUR', 30),
    standPerDay: number('CHAT_LIMIT_STAND_PER_DAY', 500),
    promptChars: number('CHAT_LIMIT_PROMPT_CHARS', 4000),
    modelTimeoutMs: number('CHAT_LIMIT_MODEL_TIMEOUT_MS', 60_000)
  }
}

const HOUR = 3_600_000
const DAY = 24 * HOUR
// Счётчики живут в памяти процесса: перезапуск контейнера обнуляет окна, суточный потолок стенда начинается заново.
const hits = new Map<string, number[]>()

function recent(key: string, window: number, now: number) {
  const list = (hits.get(key) ?? []).filter(time => now - time < window)
  hits.set(key, list)
  return list
}

function tooMany(event: EditorEvent, message: string, wait: number) {
  event.res.headers.set('retry-after', String(Math.max(1, Math.ceil(wait / 1000))))
  return createError({ status: 429, message })
}

/** Посетитель определяется адресом за прокси (X-Forwarded-For ставит прокси стенда). Без заголовка все посетители делят одну корзину. */
export function consumeEditorQuota(event: EditorEvent, now = Date.now()) {
  const { visitorPerHour, standPerDay } = editorLimits()
  const stand = recent('stand', DAY, now)
  if (stand.length >= standPerDay) {
    throw tooMany(event, 'Дневной лимит демо исчерпан: на всех посетителей приходится ' + standPerDay + ' действий с ИИ в сутки. Попробуйте завтра.', stand[0]! + DAY - now)
  }
  const hops = (event.req.headers.get('x-forwarded-for') || '').split(',')
  const key = 'ip:' + (hops[hops.length - 1]?.trim() || 'unknown')
  const list = recent(key, HOUR, now)
  if (list.length >= visitorPerHour) {
    throw tooMany(event, 'Вы использовали ' + visitorPerHour + ' действий с ИИ за час — это предел демо. Продолжить можно через ' + Math.ceil((list[0]! + HOUR - now) / 60_000) + ' мин.', list[0]! + HOUR - now)
  }
  list.push(now)
  stand.push(now)
  if (hits.size > 10_000) for (const name of [...hits.keys()]) if (!recent(name, DAY, now).length) hits.delete(name)
}

/** Понятный посетителю текст сбоя модели. Подробности провайдера и ключ в ответ не попадают. */
export function describeEditorModelError(error: unknown) {
  const { statusCode, name } = (error ?? {}) as { statusCode?: number, name?: string }
  if (statusCode === 402) return { status: 502, message: 'Баланс ключа провайдера исчерпан. Сообщите администратору демо и повторите позже.' }
  if (statusCode === 401 || statusCode === 403) return { status: 502, message: 'Провайдер отклонил ключ доступа. Сообщите администратору демо.' }
  if (statusCode === 429) return { status: 503, message: 'Провайдер сейчас перегружен запросами. Повторите через минуту.' }
  if (name === 'TimeoutError' || name === 'AbortError') return { status: 504, message: 'Модель не ответила вовремя. Повторите действие.' }
  return { status: 502, message: 'Не удалось получить ответ модели. Повторите действие.' }
}
