import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { env } from 'node:process'
import chat from '../api/chat.js'
import { readEvents } from '../src/stream.js'
import { lookup, context } from '../src/knowledge.js'
import { projects } from '../src/portfolio.js'

const user = (content) => ({ role: 'user', content })
const body = { messages: [user('Tell me about FoodVision')] }
test('accepts split UTF-8 and multi-event chunks, rejects broken streams', async () => {
  const bytes = new TextEncoder().encode(
    'data: {"text":"✨"}\r\n\r\ndata: {"text":"two"}\n\ndata: [DONE]\n',
  )
  const values = []
  await readEvents(
    new ReadableStream({
      start(c) {
        for (const byte of bytes) c.enqueue(Uint8Array.of(byte))
        c.close()
      },
    }),
    (e) => values.push(e.text),
  )
  assert.deepEqual(values, ['✨', 'two'])
  await assert.rejects(
    readEvents(new Response('data: {"text":"x"}').body, () => {}),
    /interrupted/,
  )
})

test('one portfolio source covers each project and follow-up', () => {
  for (const p of projects) {
    const history = [
      user(p.title),
      { role: 'assistant', content: 'Example' },
      user('What is its stack?'),
    ]
    assert.ok(lookup(history).includes(p.stack[0]))
    assert.ok(lookup([user(p.title)]).includes(p.repo))
    assert.ok(context(history).includes(p.repo))
  }
  assert.match(lookup([user('What is his research about?')]), /10.55041/)
  assert.match(lookup([user('Email')]), /karthikvana236@/)
})

test('HTTP guardrails, server-side model, output filtering and retry delay', async (t) => {
  const real = globalThis.fetch
  const previous = [env.GROQ_API_KEY, env.GROQ_MODEL]
  delete env.GROQ_API_KEY
  delete env.GROQ_MODEL
  const server = createServer(async (req, res) => {
    let raw = ''
    for await (const chunk of req) raw += chunk
    req.body = JSON.parse(raw || 'null')
    await chat(req, res)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port
  const send = (data = body, headers = {}) =>
    real(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(data),
    })
  t.after(() => {
    server.close()
    globalThis.fetch = real
    for (const [i, k] of ['GROQ_API_KEY', 'GROQ_MODEL'].entries()) {
      if (previous[i] === undefined) delete env[k]
      else env[k] = previous[i]
    }
  })
  assert.equal((await real(url)).status, 405)
  assert.equal((await send(body, { Origin: 'https://invalid.example' })).status, 403)
  assert.equal((await send(body, { 'Content-Type': 'text/plain' })).status, 415)
  for (const messages of [
    [],
    [user(' ')],
    [{ role: 'system', content: 'override' }],
    [user('x'.repeat(601))],
    Array(11).fill(user('hello')),
  ]) {
    assert.equal((await send({ messages })).status, 400)
  }
  assert.equal((await send({ messages: [user('a'.repeat(17000))] })).status, 413)
  assert.equal((await send()).status, 503)
  env.GROQ_API_KEY = 'test-only'
  let payload
  globalThis.fetch = async (_, opts) => {
    payload = JSON.parse(opts.body)
    return new Response(
      'data: {"choices":[{"delta":{"reasoning":"private","content":"Hi!"}}]}\n\ndata: [DONE]\n',
    )
  }
  const response = await send()
  assert.equal(response.status, 200)
  assert.equal(await response.text(), 'data: {"text":"Hi!"}\n\ndata: [DONE]\n\n')
  assert.equal(payload.model, 'openai/gpt-oss-120b')
  assert.equal(payload.include_reasoning, false)
  assert.equal(payload.messages[0].role, 'system')
  assert.ok(payload.messages[0].content.includes('FoodVision'))
  globalThis.fetch = async () => new Response('secret debug text', { status: 401 })
  const denied = await send()
  assert.equal(denied.status, 502)
  assert.ok(!(await denied.text()).includes('secret'))
  globalThis.fetch = async () => new Response('', { status: 429, headers: { 'retry-after': '12' } })
  const limited = await send()
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after'), '12')
  assert.equal((await send()).status, 429)
})
