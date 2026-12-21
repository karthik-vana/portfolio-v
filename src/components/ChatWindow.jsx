import { useEffect, useRef, useState } from 'react'
import {
  Clapperboard,
  Contact,
  Download,
  Ellipsis,
  Mic,
  MicOff,
  Send,
  Trash2,
  X,
} from 'lucide-react'
import { quick } from '../faq'
import { cv, book, socials, email, phone } from '../profile'
import MessageBubble from './MessageBubble'

export default function ChatWindow({ left, close, send, busy, messages, clear }) {
  const [input, edit] = useState('')
  const [panel, show] = useState('')
  const [status, report] = useState('')
  const [listening, listen] = useState(false)
  const recognition = useRef(null),
    dialog = useRef(null),
    log = useRef(null),
    field = useRef(null)
  useEffect(() => {
    const box = dialog.current
    box.showModal()
    return () => {
      box.close()
      recognition.current?.abort()
    }
  }, [])
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight
  }, [messages, busy, panel])
  function microphone() {
    if (listening) {
      recognition.current?.stop()
      return
    }
    const Recognizer = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognizer) {
      report('Voice input isn’t supported here. Please type your question.')
      return
    }
    report('')
    try {
      const rec = new Recognizer()
      recognition.current = rec
      rec.lang = 'en-IN'
      rec.interimResults = true
      rec.onresult = (e) =>
        edit(
          (input + ' ' + Array.from(e.results, (r) => r[0].transcript).join(' '))
            .trim()
            .slice(0, 1000),
        )
      rec.onerror = (e) => {
        if (e.error !== 'aborted')
          report('Couldn’t hear you. Check microphone access or type instead.')
      }
      rec.onend = () => listen(false)
      rec.start()
      listen(true)
    } catch {
      listen(false)
      report('Microphone unavailable. Type your question below.')
    }
  }
  function submit(value) {
    if (!value.trim() || busy) return
    recognition.current?.abort()
    send(value)
    edit('')
    report('')
    show('')
    field.current.focus()
  }
  async function share() {
    const url = location.origin
    try {
      if (navigator.share) await navigator.share({ title: 'Karthik Vana', url })
      else {
        await navigator.clipboard.writeText(url)
        report('Portfolio link copied')
      }
    } catch (e) {
      if (e.name !== 'AbortError') report(url)
    }
    show('')
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Nova assistant"
      className={'jarvis-chat ' + (left ? 'left' : '')}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="chat-inner">
        <div className="chat-head">
          <strong>
            Nova<i>.</i>
          </strong>
          <button
            title="Play hero intro"
            aria-label="Play hero intro"
            onClick={() => {
              close()
              window.dispatchEvent(new Event('replay-intro'))
            }}
          >
            <Clapperboard />
          </button>
          <a href={cv} download title="Download résumé" aria-label="Download résumé">
            <Download />
          </a>
          <button
            title="Karthik’s card"
            aria-label="Karthik’s card"
            aria-expanded={panel === 'card'}
            onClick={() => show(panel === 'card' ? '' : 'card')}
          >
            <Contact />
          </button>
          <button
            title="Tools"
            aria-label="Tools"
            aria-expanded={panel === 'tools'}
            onClick={() => show(panel === 'tools' ? '' : 'tools')}
          >
            <Ellipsis />
          </button>
          <button
            title="Clear conversation"
            aria-label="Clear conversation"
            disabled={!messages.length}
            onClick={() => {
              clear()
              edit('')
              report('')
              show('')
              recognition.current?.abort()
            }}
          >
            <Trash2 />
          </button>
          <button title="Close Nova" aria-label="Close Nova" onClick={close}>
            <X />
          </button>
        </div>
        {panel === 'tools' && (
          <div className="quick">
            <button
              onClick={() => {
                close()
                window.scrollTo(0, 0)
              }}
            >
              Scroll to top
            </button>
            <button onClick={share}>Share portfolio</button>
            <a href={cv} download>
              Download résumé
            </a>
            <a href={book} target="_blank" rel="noreferrer">
              Portfolio PDF
            </a>
            <a href={'mailto:' + email}>Email Karthik</a>
          </div>
        )}
        {panel === 'card' && (
          <div className="card">
            <img width="58" height="66" src="/profile_photo.jpg" alt="" />
            <div>
              <strong>Karthik Vana · AI/ML Engineer</strong>
              <br />
              <a href={'tel:' + phone}>{phone}</a>
            </div>
            <div>
              {Object.entries(socials).map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer">
                  {name}
                </a>
              ))}
            </div>
          </div>
        )}
        <div
          ref={log}
          className="chat-log"
          role="log"
          aria-live="polite"
          aria-busy={busy}
          onClick={() => show('')}
        >
          {!messages.length && (
            <div className="welcome">
              <img src="/media/orb.webp" alt="" width="76" height="76" />
              <h2>
                Ask Nova<span>.</span>
              </h2>
              <p>I can walk you through Karthik’s projects, research and experience.</p>
              <div className="quick">
                {quick.map((label) => (
                  <button key={label} onClick={() => submit(label)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <MessageBubble
              message={m}
              key={i}
              retry={
                !busy && i === messages.length - 1
                  ? () => send(messages[i - 1].content, true)
                  : null
              }
            />
          ))}
          {busy && messages.at(-1)?.role === 'user' && <p>Thinking…</p>}
        </div>
        <div className="note" role="status">
          {status ||
            (listening ? 'Listening…' : 'Quick answers are local. Other questions go to Groq.')}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(input)
          }}
        >
          <textarea
            ref={field}
            rows={2}
            maxLength={1000}
            aria-label="Question for Nova"
            placeholder="Ask Nova anything…"
            value={input}
            onChange={(e) => edit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                submit(input)
              }
            }}
          />
          <button
            type="button"
            aria-label={listening ? 'Stop listening' : 'Voice input'}
            aria-pressed={listening}
            onClick={microphone}
          >
            {listening ? <MicOff /> : <Mic />}
          </button>
          <button disabled={busy || !input.trim()} aria-label="Send message">
            <Send />
          </button>
        </form>
      </div>
    </dialog>
  )
}
