import { useState, useRef, useEffect } from 'react'
import { useChat } from '../hooks/useChat'
import Icon from './Icon'
import './chat.css'

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
const ideas = [
  'What did Karthik build?',
  'Tell me about FoodVision',
  'What is his research about?',
  'How do I contact him?',
]

function Text({ text }) {
  return text.split(/(https:\/\/[^\s<>]+)/g).map((s, i) => {
    if (
      !/^https:\/\/(github\.com|doi\.org|www\.linkedin\.com|huggingface\.co|e-commerce1\.streamlit\.app)\//i.test(
        s,
      )
    )
      return s
    return (
      <a key={i} href={s.replace(/[).,]+$/, '')}>
        {s}
      </a>
    )
  })
}

export default function Conversation({ open, close }) {
  const { messages, busy, send, stop, clear } = useChat()
  const [value, set] = useState('')
  const [listening, listen] = useState(false)
  const [warning, warn] = useState('')
  const mic = useRef()
  const input = useRef()
  const log = useRef()
  const follow = useRef(true)
  useEffect(() => {
    if (open) input.current.focus()
    return () => mic.current?.abort()
  }, [open])
  useEffect(() => {
    if (follow.current && open) log.current.scrollTop = log.current.scrollHeight
  }, [messages, open])
  function silence() {
    mic.current?.abort()
    mic.current = null
    listen(false)
  }
  function dictate() {
    if (listening) {
      silence()
      return
    }
    warn('')
    try {
      const speech = new Recognition()
      mic.current = speech
      speech.lang = 'en-IN'
      speech.onresult = (e) => {
        if (mic.current !== speech) return
        set(e.results[0][0].transcript.slice(0, 600))
        input.current.focus()
      }
      speech.onerror = (e) => {
        if (e.error !== 'aborted')
          warn('Couldn’t hear you. Check microphone access or type a question.')
      }
      speech.onend = () => {
        if (mic.current === speech) {
          listen(false)
          mic.current = null
        }
      }
      speech.start()
      listen(true)
    } catch {
      silence()
      warn('Microphone unavailable. You can still type.')
    }
  }
  function ask(text) {
    if (busy || !text.trim()) return
    silence()
    warn('')
    follow.current = true
    send(text)
    set('')
    input.current.focus()
  }
  return (
    <div className="conversation">
      <div className="chatHead">
        <span className="orb" />
        <div>
          <strong>Nova</strong>
          <small>Portfolio assistant</small>
        </div>
        <button
          aria-label="Clear conversation"
          onClick={() => {
            silence()
            clear()
            set('')
            warn('')
            input.current.focus()
          }}
        >
          <Icon name="clear" />
        </button>
        <button aria-label="Close chat" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div
        className="history"
        ref={log}
        role="log"
        aria-label="Conversation"
        aria-busy={busy}
        onScroll={(e) => {
          const el = e.currentTarget
          follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 65
        }}
      >
        <p>Hi, I’m Nova. What would you like to know about Karthik?</p>
        {!messages.length && (
          <div className="ideas">
            {ideas.map((text) => (
              <button key={text} onClick={() => ask(text)}>
                {text}
                <Icon name="upRight" size={14} />
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div className={'message ' + m.role} key={i}>
            {m.note && <small>{m.note}</small>}
            <Text text={m.content || 'Thinking…'} />
          </div>
        ))}
      </div>
      <div className="composer">
        <small role="status">
          {warning ||
            (listening
              ? 'Listening… Review the transcript before sending.'
              : busy
                ? 'Nova is replying…'
                : 'Chat uses Groq when available. Avoid private details.')}
        </small>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            ask(value)
          }}
        >
          <input
            aria-label="Message Nova"
            placeholder="Ask about Karthik…"
            value={value}
            ref={input}
            autoComplete="off"
            maxLength={600}
            onChange={(e) => set(e.target.value)}
          />
          {Recognition && !busy && (
            <button
              type="button"
              aria-pressed={listening}
              aria-label={listening ? 'Stop microphone' : 'Use microphone'}
              onClick={dictate}
            >
              <Icon name="mic" />
            </button>
          )}
          {busy ? (
            <button key="stop" type="button" onClick={stop} aria-label="Stop response">
              ■
            </button>
          ) : (
            <button key="send" type="submit" disabled={!value.trim()} aria-label="Send message">
              <Icon name="up" />
            </button>
          )}
        </form>
      </div>
    </div>
  )
}
