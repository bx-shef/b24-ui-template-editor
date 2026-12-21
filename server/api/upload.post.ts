import { createError, defineEventHandler } from 'nuxt/server'
import { saveImage } from '../utils/saveImage'
import { imageFormats } from '../utils/images'
import { createWriteQuota } from '../utils/writeQuota'

const takeUpload = createWriteQuota(30, 300)

export default defineEventHandler(async event => {
  const reader = event.req.body?.getReader()
  if (!reader) throw createError({ status: 400 })
  const visitor = (event.req.headers.get('x-forwarded-for') || '').split(',').at(-1)?.trim() || 'unknown'
  const wait = takeUpload([visitor])
  if (wait) {
    reader.releaseLock()
    event.res.headers.set('retry-after', String(wait))
    throw createError({ status: 429, message: 'Лимит загрузок изображений исчерпан. Повторите позже.' })
  }
  let size = 0
  const chunks: Uint8Array[] = []
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 2 * 1024 * 1024) {
        await reader.cancel()
        throw createError({ status: 413, message: 'Выберите файл размером до 2 МБ' })
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const bytes = Buffer.concat(chunks)
  const format = imageFormats.find(format => format.matches(bytes))
  if (!format) throw createError({ status: 415, message: 'Поддерживаются PNG, JPEG, GIF и WebP' })
  const id = saveImage(bytes, format.extension)
  return { url: '/images/' + id }
})
