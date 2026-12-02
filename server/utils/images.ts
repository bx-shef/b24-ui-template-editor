import { resolve } from 'node:path'

export const imageDirectory = () => resolve(process.env.CHAT_DATA_DIR || '.data', 'editor-images')
export const imageFormats = [
  { extension: 'png', mime: 'image/png', matches: (b: Buffer) => b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) },
  { extension: 'jpg', mime: 'image/jpeg', matches: (b: Buffer) => b.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')) },
  { extension: 'gif', mime: 'image/gif', matches: (b: Buffer) => ['GIF87a', 'GIF89a'].includes(b.toString('ascii', 0, 6)) },
  { extension: 'webp', mime: 'image/webp', matches: (b: Buffer) => b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' }
]
