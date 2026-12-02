import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createError, defineEventHandler } from 'nuxt/server'
import { imageDirectory, imageFormats } from '../utils/images'

export default defineEventHandler(async event => {
  const reader = event.req.body?.getReader()
  if (!reader) throw createError({ status: 400 })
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
  const id = randomUUID() + '.' + format.extension
  await mkdir(imageDirectory(), { recursive: true })
  await writeFile(join(imageDirectory(), id), bytes, { flag: 'wx' })
  return { url: '/images/' + id }
})
