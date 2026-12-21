import { useEffect, useState, useRef } from 'react'
import { localReply } from '../faq'

function message(role, content) {
  return {
    role,
    content,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }
}
export default function useChat() {
  const [messages, set] = useState([])
  const current = useRef(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => () => current.current?.abort(), [])
  function stop() {
    current.current?.abort()
    current.current = null
    setBusy(false)
  }
  function clear() {
    stop()
    set([])
  }
  async function send(value, retry = false) {
    const q = value.trim()
    if (!q || current.current) return
    const history = retry ? messages.slice(0, -2) : messages
    const conversation = [...history, message('user', q)]
    const controller = new AbortController()
    current.current = controller
    setBusy(true)
    set(conversation)
    const timeout = setTimeout(() => controller.abort(), 28000)
    let text = ''
    function reply(content, notice = '') {
      if (current.current === controller)
        set([...conversation, { ...message('assistant', content), notice }])
    }
    let limited = false
    try {
      const faq = localReply(q, history)
      if (faq) {
        const words = faq.match(/\S+\s*/g) || []
        for (let i = 0; i < words.length; i += 5) {
          if (controller.signal.aborted) return
          text += words.slice(i, i + 5).join('')
          reply(text)
          await new Promise((r) => setTimeout(r, 22))
        }
        return
      }
      const safe = conversation
        .slice(-5)
        .map(({ role, content }) => ({ role, content: content.slice(0, 1000) }))
      const response = await fetch('/api/chat', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: safe }),
      })
      limited = response.status === 429
      if (!response.ok || !response.headers.get('content-type')?.includes('ndjson')) throw Error()
      const stream = response.body.getReader(),
        decoder = new TextDecoder()
      let pending = ''
      while (!controller.signal.aborted) {
        const { value, done } = await stream.read()
        if (done) throw Error()
        pending += decoder.decode(value, { stream: true })
        const rows = pending.split('\n')
        pending = rows.pop()
        for (const row of rows) {
          const chunk = JSON.parse(row)
          if (chunk.error) throw Error()
          if (chunk.done && text) return
          if (chunk.text) {
            text += chunk.text
            reply(text)
          }
        }
      }
    } catch {
      const local = localReply(q, history, true)
      reply(
        text ||
          local ||
          'I can still help with Karthik’s projects, education, research, skills or contact details.',
        text
          ? 'Reply interrupted.'
          : limited
            ? 'Request limit reached. Try again in one minute.'
            : 'Using the local profile. Live replies are unavailable.',
      )
    } finally {
      clearTimeout(timeout)
      if (current.current === controller) {
        current.current = null
        setBusy(false)
      }
    }
  }
  return { messages, busy, send, clear }
}
