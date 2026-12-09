import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'

async function listen(server) {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return server.address().port
}

async function start(t, env) {
  const reserve = createServer()
  const port = await listen(reserve)
  await new Promise(resolve => reserve.close(resolve))
  const dir = await mkdtemp(join(tmpdir(), 'b24-editor-ai-'))
  const app = spawn(process.execPath, ['.output/server/index.mjs'], {
    stdio: 'pipe',
    env: { NODE_ENV: 'production', HOST: '127.0.0.1', PORT: String(port), CHAT_DATA_DIR: dir, ...env }
  })
  let output = ''
  for (const stream of [app.stdout, app.stderr]) stream.on('data', chunk => { output += chunk })
  t.after(async () => {
    if (app.exitCode === null) {
      const exited = once(app, 'exit')
      app.kill()
      await exited
    }
    await rm(dir, { recursive: true, force: true })
  })
  const origin = 'http://127.0.0.1:' + port
  for (let attempt = 0; ; attempt++) {
    if (app.exitCode !== null || attempt > 150) assert.fail('Nitro did not start. Run npm run build first. ' + output)
    if (await fetch(origin + '/api/provider').then(r => r.ok).catch(() => false)) break
    await delay(100)
  }
  const cookies = new Map()
  let csrf
  const home = await fetch(origin + '/')
  for (const item of home.headers.getSetCookie()) {
    const cookie = item.slice(0, item.indexOf(';'))
    cookies.set(cookie.slice(0, cookie.indexOf('=')), cookie.slice(cookie.indexOf('=') + 1))
  }
  csrf = (await home.text()).match(/name="csrf-token" content="([^"]+)"/)?.[1]
  const request = async (path, { body, address, token } = {}) => {
    const headers = { cookie: [...cookies].map(pair => pair.join('=')).join('; '), 'csrf-token': csrf, 'content-type': 'application/json' }
    if (address) headers['x-forwarded-for'] = address
    if (token) headers.authorization = 'Bearer ' + token
    const response = await fetch(origin + path, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) })
    const text = await response.text()
    return { status: response.status, text, headers: response.headers, json: () => JSON.parse(text) }
  }
  return { request, output: () => output }
}

test('open demo runs AI actions without a code, within limits, and explains provider failures', { timeout: 60_000 }, async (t) => {
  const seen = []
  let mode = 'ok'
  const provider = createServer(async (req, res) => {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    seen.push({ auth: req.headers.authorization, body: JSON.parse(Buffer.concat(chunks)) })
    if (mode === 'hang') return
    if (mode === 'balance') {
      res.writeHead(402, { 'content-type': 'application/json' })
      return res.end(JSON.stringify({ error: { message: 'Insufficient Balance' } }))
    }
    res.writeHead(200, { 'content-type': 'text/event-stream' })
    const base = { id: 'x', object: 'chat.completion.chunk', created: 1, model: 'm' }
    const parts = mode === 'empty' ? [['', 'stop']] : [['Исправленный ', null], ['текст', null], ['', 'stop']]
    for (const [text, finish] of parts) {
      res.write('data: ' + JSON.stringify({ ...base, choices: [{ index: 0, delta: text ? { content: text } : {}, finish_reason: finish }] }) + '\n\n')
    }
    res.end('data: [DONE]\n\n')
  })
  const providerPort = await listen(provider)
  t.after(() => { provider.closeAllConnections(); provider.close() })
  const base = {
    CHAT_PROVIDER: 'deepseek', CHAT_BASE_URL: 'http://127.0.0.1:' + providerPort + '/v1',
    CHAT_API_KEY: 'sk-secret-provider-key', CHAT_MODEL: 'deepseek-flash'
  }

  const open = await start(t, {
    ...base, CHAT_PUBLIC_ACCESS: '1', CHAT_LIMIT_VISITOR_PER_HOUR: '2', CHAT_LIMIT_STAND_PER_DAY: '5', CHAT_LIMIT_PROMPT_CHARS: '40', CHAT_LIMIT_MODEL_TIMEOUT_MS: '1500', CHAT_OPERATOR_TOKEN: 'operator-code'
  })
  const status = (await open.request('/api/provider')).json()
  assert.deepEqual(status, { enabled: true, requiresToken: false, publicAccess: true })

  const run = (body, address = '203.0.113.1') => open.request('/api/completion', { body: { mode: 'fix', ...body }, address })
  const fixed = await run({ prompt: 'Исправь тэкст' })
  assert.equal(fixed.status, 200)
  assert.equal(fixed.text, 'Исправленный текст')
  assert.equal(seen[0].auth, 'Bearer sk-secret-provider-key')
  assert.deepEqual(seen[0].body.thinking, { type: 'disabled' })
  // Длина ответа ограничена режимом действия
  assert.equal(seen[0].body.max_tokens ?? seen[0].body.max_completion_tokens, 500)
  assert.equal((await run({ prompt: 'я'.repeat(41) })).status, 413)
  // Типы вне строки не обходят лимит длины и не доходят до провайдера
  const calls = seen.length
  assert.equal((await run({ prompt: [{ role: 'user', content: 'я'.repeat(500) }] })).status, 400)
  assert.equal((await run({ prompt: 'Перевод', mode: 'translate', language: 'я'.repeat(500) })).status, 400)
  assert.equal((await run({ prompt: 'Действие', mode: 'unknown' })).status, 400)
  assert.equal(seen.length, calls)
  await run({ prompt: 'Второе' })
  const denied = await run({ prompt: 'Третье' })
  assert.equal(denied.status, 429)
  assert.match(denied.json().message, /предел демо/)
  assert.ok(Number(denied.headers.get('retry-after')) > 0)

  mode = 'balance'
  const balance = await run({ prompt: 'Без средств' }, '203.0.113.2')
  assert.equal(balance.status, 502)
  assert.match(balance.json().message, /Баланс ключа провайдера исчерпан/)
  assert.ok(!balance.text.includes('Insufficient') && !balance.text.includes('sk-secret'))
  mode = 'empty'
  const empty = await run({ prompt: 'Пустой ответ' }, '203.0.113.3')
  assert.equal(empty.status, 502)
  assert.match(empty.json().message, /пустой ответ/)
  // Провайдер молчит дольше предела: 504 с понятным текстом, а не «пустой ответ»
  mode = 'hang'
  const silent = await run({ prompt: 'Без ответа' }, '203.0.113.5')
  assert.equal(silent.status, 504)
  assert.match(silent.json().message, /не ответила вовремя/)
  mode = 'ok'
  assert.equal((await run({ prompt: 'Пятый' }, '203.0.113.4')).status, 429)
  assert.match((await run({ prompt: 'Пятый' }, '203.0.113.4')).json().message, /Дневной лимит/)
  // Оператор с кодом идёт без лимитов, даже когда потолок стенда исчерпан
  const operator = await open.request('/api/completion', { body: { mode: 'fix', prompt: 'Оператор' }, token: 'operator-code', address: '203.0.113.4' })
  assert.equal(operator.status, 200)
  assert.ok(!open.output().includes('sk-secret-provider-key'), 'ключ не попадает в журнал сервера')

  // Без CHAT_PUBLIC_ACCESS по-прежнему нужен код оператора.
  const closed = await start(t, { ...base, CHAT_OPERATOR_TOKEN: 'operator-code' })
  assert.deepEqual((await closed.request('/api/provider')).json(), { enabled: true, requiresToken: true, publicAccess: false })
  assert.equal((await closed.request('/api/completion', { body: { prompt: 'Без кода' } })).status, 401)
  assert.equal((await closed.request('/api/completion', { body: { prompt: 'С кодом' }, token: 'operator-code' })).status, 200)
  // Без ключа и кода провайдер выключен.
  const off = await start(t, { CHAT_PROVIDER: 'deepseek', CHAT_MODEL: 'deepseek-flash' })
  assert.equal((await off.request('/api/provider')).json().enabled, false)
})
