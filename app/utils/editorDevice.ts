import { LoggerWithoutDebug, Wllama } from '@wllama/wllama'
import wasmURL from '@wllama/wllama/esm/wasm/wllama.wasm?url'

const model =
  'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_0.gguf?download=true'
const contextSize = 1024
const maxReply = 192
const instruction =
  'You are a copy editor. Rewrite the user text in its original language with clearer and more concise wording. Preserve each action, date, name and number. Return only the revised passage.'
let loaded: Wllama | undefined
let turn: Promise<void> = Promise.resolve()

async function load(signal: AbortSignal, report: (value: string) => void) {
  signal.throwIfAborted()
  if (loaded) return loaded
  if (
    !window.isSecureContext ||
    !navigator.storage?.getDirectory ||
    typeof WebAssembly === 'undefined'
  )
    throw new Error('Для модели нужны HTTPS, WebAssembly и локальное хранилище файлов браузера.')

  const engine = new Wllama(
    { default: wasmURL },
    { suppressNativeLog: true, logger: LoggerWithoutDebug, allowOffline: true }
  )
  report('Проверяем кэш и загружаем модель…')
  try {
    await engine.loadModelFromUrl(model, {
      n_ctx: contextSize,
      n_threads: 1,
      n_gpu_layers: 0,
      signal,
      progressCallback: ({ loaded: bytes, total }) => {
        if (signal.aborted) return
        const actual = Math.floor(bytes / 1_000_000)
        const expected = total ? Math.ceil(total / 1_000_000) : 429
        report(
          total && bytes >= total
            ? 'Готовим модель…'
            : `Загрузка модели: ${actual} из ${expected} МБ`
        )
      }
    })
    signal.throwIfAborted()
    loaded = engine
    return engine
  } catch (error) {
    await engine.exit().catch(() => {})
    if (signal.aborted) throw error
    throw new Error(
      'Не удалось загрузить модель. Проверьте соединение и свободное место в браузере.',
      { cause: error }
    )
  }
}

export function releaseEditorModel() {
  turn = turn
    .then(async () => {
      const engine = loaded
      loaded = undefined
      if (engine) await engine.exit()
    })
    .catch(() => {})
}

export async function generateEditorText(
  text: string,
  signal: AbortSignal,
  report: (value: string) => void
) {
  const work = turn.then(async () => {
    const engine = await load(signal, report)
    signal.throwIfAborted()
    const tokenCount = (await engine.tokenize(instruction + '\n' + text, { parseSpecial: false }))
      .length
    if (tokenCount > contextSize - maxReply - 64)
      throw new Error('Выделенный фрагмент слишком длинный. Сократите его и повторите.')

    report('Qwen редактирует выделенный текст на устройстве…')
    const stream = await engine.createChatCompletion({
      messages: [
        { role: 'system', content: instruction },
        { role: 'user', content: text }
      ],
      stream: true,
      abortSignal: signal,
      temperature: 0.1,
      max_tokens: maxReply
    })
    let result = ''
    for await (const chunk of stream) {
      signal.throwIfAborted()
      result += chunk.choices[0]?.delta.content ?? ''
    }
    result = result.trim()
    if (!result) throw new Error('Модель вернула пустое предложение. Попробуйте другой фрагмент.')
    return result
  })
  turn = work.then(
    () => {},
    () => {}
  )
  return work
}
