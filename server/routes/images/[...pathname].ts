import { join } from 'node:path'
import { readFile } from 'node:fs/promises'
import { createError, defineEventHandler, getRouterParam } from 'nuxt/server'
import { imageDirectory, imageFormats } from '../../utils/images'

export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'pathname') || ''
  const format = imageFormats.find(format => id.endsWith('.' + format.extension))
  if (!format || !/^[a-f0-9-]{36}\.[a-z]+$/.test(id)) throw createError({ status: 404 })
  try {
    return new Response(new Uint8Array(await readFile(join(imageDirectory(), id))), {
      headers: { 'Content-Type': format.mime, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" }
    })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw createError({ status: 404 })
    throw error
  }
})
