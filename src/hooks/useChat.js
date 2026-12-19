import { useEffect, useRef, useState } from 'react'
import { readEvents } from '../stream'
import { lookup } from '../knowledge'

export function useChat() {
  const [messages, update] = useState([])
  const [busy, setBusy] = useState(false)
  const active = useRef()
  const waitUntil = useRef(0)
  useEffect(() => () => active.current?.abort(), [])
  function stop() {
    active.current?.abort()
    active.current = null
    setBusy(false)
    update((items) =>
      items.map((m) =>
        m.pending
          ? { ...m, pending: false, note: 'Stopped', content: m.content || 'Reply cancelled.' }
          : m,
      ),
    )
  }
  function clear() {
    stop()
    update([])
  }
  async function send(value) {
    const content = value.trim()
    if (!content || active.current || content.length > 600) return
    const pending = new AbortController()
    active.current = pending
    const previous = [...messages, { role: 'user', content }].slice(-17)
    const history = previous
      .slice(-9)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }))
    let reply = ''
    function render(done, note) {
      if (active.current === pending)
        update([...previous, { role: 'assistant', content: reply, pending: !done, note }])
    }
    render(false)
    setBusy(true)
    const timer = setTimeout(() => pending.abort(), 24000)
    try {
      if (waitUntil.current > Date.now()) throw Error('Cooling down')
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: pending.signal,
      })
      if (response.status === 429)
        waitUntil.current = Date.now() + (Number(response.headers.get('retry-after')) || 60) * 1000
      if (!response.ok || !response.headers.get('content-type')?.includes('text/event-stream'))
        throw Error('Unavailable')
      await readEvents(response.body, (event) => {
        if (typeof event.text !== 'string') throw Error('Invalid response')
        reply += event.text
        render(false)
      })
      if (!reply.trim()) throw Error('No text')
      render(true)
    } catch {
      if (active.current !== pending) return
      const seconds = Math.ceil((waitUntil.current - Date.now()) / 1000)
      const reason =
        seconds > 0
          ? 'Rate limit · retry in ' + seconds + 's'
          : reply
            ? 'Stream interrupted'
            : 'Live chat unavailable'
      reply = lookup(history)
      render(true, reason + ' · Local portfolio lookup')
    } finally {
      clearTimeout(timer)
      if (active.current === pending) {
        active.current = null
        setBusy(false)
      }
    }
  }
  return { messages, busy, send, stop, clear }
}
