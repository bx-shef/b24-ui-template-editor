import { randomUUID } from 'node:crypto'
import { mkdirSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createError } from 'nuxt/server'
import { imageDirectory } from './images'

function limit(name: string, fallback: number) {
  const raw = process.env[name]
  if (raw === undefined || !raw.trim()) return fallback
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('Некорректное значение ' + name)
  return value
}

export function saveImage(bytes: Buffer, extension: string) {
  const directory = imageDirectory()
  const maxBytes = limit('EDITOR_IMAGE_QUOTA_BYTES', 100 * 1024 * 1024)
  const maxFiles = limit('EDITOR_IMAGE_MAX_FILES', 1024)
  mkdirSync(directory, { recursive: true })

  // A SQLite write transaction serializes writers sharing the Docker volume.
  // The filesystem is the source of truth, including uploads from earlier versions.
  const lock = new DatabaseSync(join(directory, '.quota.sqlite'))
  try {
    lock.exec('PRAGMA busy_timeout=5000; BEGIN IMMEDIATE')
    let used = 0
    let count = 0
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (!entry.isFile() || entry.name.startsWith('.quota.sqlite')) continue
      const path = join(directory, entry.name)
      if (/^\.incoming-[0-9a-f-]{36}$/.test(entry.name)) {
        // A process that crashed before publication left no reference to this file.
        rmSync(path)
        continue
      }
      used += statSync(path).size
      count++
    }
    if (count >= maxFiles || bytes.length > maxBytes - used) {
      throw createError({ status: 507, message: 'Хранилище изображений заполнено. Обратитесь к администратору.' })
    }

    const uuid = randomUUID()
    const id = uuid + '.' + extension
    const partial = join(directory, '.incoming-' + uuid)
    try {
      writeFileSync(partial, bytes, { flag: 'wx', mode: 0o600 })
      renameSync(partial, join(directory, id))
    } finally {
      rmSync(partial, { force: true })
    }
    return id
  } finally {
    // Closing the connection releases the lock on success, error or process exit.
    lock.close()
  }
}
