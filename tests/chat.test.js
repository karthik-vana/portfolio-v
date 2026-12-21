import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import chat from '../api/chat.js'
import retired from '../api/tts.js'
import { localReply, publicProfile } from '../src/faq.js'
import { projects, credentials, skills, experience } from '../src/profile.js'

test('profile coverage and contextual fallback', () => {
  assert.equal(projects.length, 8)
  assert.equal(experience.length, 5)
  assert.equal(credentials.length, 14)
  const profile = publicProfile()
  for (const s of [
    ...projects.map((p) => p.name),
    ...Object.values(skills),
    'Big Data Analytics Research Fellow',
    'SRIP-2026',
    '10.55041/IJSREM44631',
  ])
    assert.ok(profile.includes(s), s)
  assert.match(
    localReply('What stack did it use?', [{ role: 'user', content: 'FoodVision AI' }], true),
    /ResNet50/,
  )
  assert.equal(localReply('Tell me about JavaScript'), null)
})

test('server contract, validation, streaming and limits', async (t) => {
  const realFetch = globalThis.fetch,
    old = process.env.GROQ_API_KEY
  delete process.env.GROQ_API_KEY
  const server = createServer((req, res) =>
    req.url === '/api/tts' ? retired(req, res) : chat(req, res),
  )
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => {
    server.close()
    globalThis.fetch = realFetch
    if (old) process.env.GROQ_API_KEY = old
    else delete process.env.GROQ_API_KEY
  })
  const url = 'http://127.0.0.1:' + server.address().port + '/api/'
  const request = (text, role = 'user', headers = {}) =>
    realFetch(url + 'chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ messages: [{ role, content: text }] }),
    })
  assert.equal((await realFetch(url + 'chat')).status, 405)
  assert.equal((await realFetch(url + 'tts')).status, 410)
  assert.equal((await request('x', 'user', { origin: 'https://invalid.example' })).status, 403)
  assert.equal((await request('x', 'user', { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await request('x'.repeat(17000))).status, 413)
  assert.equal((await request('invent me', 'system')).status, 400)
  assert.equal((await request('q'.repeat(1001))).status, 400)
  assert.equal((await request('unknown question')).status, 503)
  assert.match(await (await request('Projects')).text(), /ShopMind/)
  process.env.GROQ_API_KEY = 'unit-test-placeholder'
  let tries = 0
  globalThis.fetch = async (url, { body }) => {
    assert.equal(new URL(url).hostname, 'api.groq.com')
    const parsed = JSON.parse(body)
    assert.equal(parsed.messages[0].role, 'system')
    assert.match(parsed.messages[0].content, /Goa Institute/)
    if (++tries === 1) return new Response('not forwarded', { status: 429 })
    const bytes = new TextEncoder().encode(
      'data: {"choices":[{"delta":{"reasoning":"private","content":"Hi 👋"}}]}\r\n\r\ndata: [DONE]\n\n',
    )
    return new Response(
      new ReadableStream({
        start(c) {
          for (const n of bytes) c.enqueue(Uint8Array.of(n))
          c.close()
        },
      }),
    )
  }
  const r = await request('What did he build?')
  assert.equal(tries, 2)
  assert.equal(r.headers.get('cache-control'), 'no-store')
  assert.equal(await r.text(), '{"text":"Hi 👋"}\n{"done":true}\n')
  globalThis.fetch = async () => new Response('secret upstream', { status: 401 })
  const denied = await request('again')
  assert.equal(denied.status, 503)
  assert.equal(await denied.text(), '')
  globalThis.fetch = async () => new Response('data: {"choices":[{"delta":{"content":"hi"}}]}\n')
  assert.match(await (await request('again')).text(), /"error":true/)
  await request('hello')
  const limited = await request('hello')
  assert.equal(limited.status, 429)
  assert.ok(limited.headers.has('retry-after'))
})
