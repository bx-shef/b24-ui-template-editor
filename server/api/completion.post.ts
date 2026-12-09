import { createError, defineEventHandler, readBody } from 'nuxt/server'
import { createOpenAI } from '@ai-sdk/openai'
import { streamText } from 'ai'

export default defineEventHandler(async (event) => {
  const config = editorProvider()
  const access = assertEditorAccess(event)
  const provider = createOpenAI({ baseURL: config.baseURL, apiKey: config.apiKey, ...(config.kind === 'deepseek' && { fetch: withoutThinking }) })
  const body = await readBody<{ prompt?: unknown, mode?: unknown, language?: unknown }>(event)
  const { prompt } = body
  // Типы проверяем до подсчёта длины: массив или объект в prompt/language иначе обходят лимит символов.
  if (typeof prompt !== 'string' || !prompt) {
    throw createError({ status: 400, message: 'Prompt is required' })
  }
  const modes = ['continue', 'fix', 'extend', 'reduce', 'simplify', 'summarize', 'translate']
  const mode = typeof body.mode === 'string' && modes.includes(body.mode) ? body.mode : undefined
  if (body.mode !== undefined && !mode) throw createError({ status: 400, message: 'Неизвестное действие' })
  if (body.language !== undefined && (typeof body.language !== 'string' || body.language.length > 40)) {
    throw createError({ status: 400, message: 'Некорректный язык перевода' })
  }
  const language = body.language as string | undefined
  if (prompt.length > 10_000) {
    throw createError({ status: 413, message: 'Prompt is too long' })
  }
  if (access === 'visitor') {
    const { promptChars } = editorLimits()
    if (prompt.length > promptChars) throw createError({ status: 413, message: 'Текст длиннее ' + promptChars + ' символов — выделите фрагмент покороче.' })
    consumeEditorQuota(event)
  }

  let instructions: string
  let maxOutputTokens: number

  const preserveMarkdown = 'IMPORTANT: Preserve all markdown formatting (bold, italic, links, etc.) exactly as in the original.'

  switch (mode) {
    case 'fix':
      instructions = `You are a writing assistant. Fix all spelling and grammar errors in the given text. ${preserveMarkdown} Only output the corrected text, nothing else.`
      maxOutputTokens = 500
      break
    case 'extend':
      instructions = `You are a writing assistant. Extend the given text with more details, examples, and explanations while maintaining the same style. ${preserveMarkdown} Only output the extended text, nothing else.`
      maxOutputTokens = 500
      break
    case 'reduce':
      instructions = `You are a writing assistant. Make the given text more concise by removing unnecessary words while keeping the meaning. ${preserveMarkdown} Only output the reduced text, nothing else.`
      maxOutputTokens = 300
      break
    case 'simplify':
      instructions = `You are a writing assistant. Simplify the given text to make it easier to understand, using simpler words and shorter sentences. ${preserveMarkdown} Only output the simplified text, nothing else.`
      maxOutputTokens = 400
      break
    case 'summarize':
      instructions = 'You are a writing assistant. Summarize the given text concisely while keeping the key points. Only output the summary, nothing else.'
      maxOutputTokens = 200
      break
    case 'translate':
      instructions = `You are a writing assistant. Translate the given text to ${language || 'English'}. ${preserveMarkdown} Only output the translated text, nothing else.`
      maxOutputTokens = 500
      break
    case 'continue':
    default:
      instructions = `You are a writing assistant providing inline autocompletions.
CRITICAL RULES:
- Output ONLY the NEW text that comes AFTER the user's input
- NEVER repeat any words from the end of the user's text
- Keep completions short (1 sentence max)
- Match the tone and style of the existing text
- Output plain text only, never use markdown syntax`
      maxOutputTokens = 25
      break
  }

  const failure: { error?: unknown } = {}
  const timeout = AbortSignal.timeout(editorLimits().modelTimeoutMs)
  const result = streamText({
    model: provider.chat(config.model!),
    instructions,
    prompt,
    maxOutputTokens,
    abortSignal: AbortSignal.any([event.req.signal, timeout]),
    maxRetries: 0,
    onError: ({ error }) => { failure.error = error }
  })

  // Заголовки уходят вместе с первым куском текста. Сбой до него — понятная HTTP-ошибка вместо пустого ответа 200.
  const reader = result.textStream.getReader()
  let first: ReadableStreamReadResult<string> | undefined
  try {
    do first = await reader.read()
    while (!first.done && !first.value)
  } catch (error) {
    failure.error ??= error
  }
  if (!first || first.done || !first.value) {
    // Тайм-аут SDK завершает поток без ошибки: распознаём его по сработавшему сигналу
    const { status, message } = failure.error || timeout.aborted
      ? describeEditorModelError(failure.error ?? timeout.reason)
      : { status: 502, message: 'Модель вернула пустой ответ. Повторите действие.' }
    throw createError({ status, message })
  }
  const head = first.value
  return new Response(new ReadableStream<Uint8Array>({
    start(controller) { controller.enqueue(new TextEncoder().encode(head)) },
    async pull(controller) {
      try {
        const next = await reader.read()
        if (next.done) controller.close()
        else controller.enqueue(new TextEncoder().encode(next.value))
      } catch (error) {
        controller.error(error)
      }
    },
    cancel: reason => reader.cancel(reason)
  }), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
})
