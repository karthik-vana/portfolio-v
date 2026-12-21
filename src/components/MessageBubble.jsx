import { useState } from 'react'
import { Copy } from 'lucide-react'
function format(text) {
  return text
    .split(
      /(\x60\x60\x60[\s\S]*?\x60\x60\x60|\*\*[^*]+\*\*|\x60[^\x60]+\x60|https:\/\/[^\s<>"()]+)/g,
    )
    .map((s, i) => {
      if (s.startsWith('\x60\x60\x60'))
        return (
          <pre key={i}>
            <code>{s.slice(3, -3)}</code>
          </pre>
        )
      if (s.startsWith('\x60')) return <code key={i}>{s.slice(1, -1)}</code>
      if (s.startsWith('**')) return <strong key={i}>{s.slice(2, -2)}</strong>
      if (s.startsWith('https://'))
        return (
          <a key={i} href={s.replace(/[.,]$/, '')} target="_blank" rel="noreferrer">
            {s}
          </a>
        )
      return s.replace(/^#{1,5} /gm, '').replace(/^[-*] /gm, '• ')
    })
}
export default function MessageBubble({ message, retry }) {
  const [status, report] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(message.content)
      report('Copied')
    } catch {
      report('Select text to copy')
    }
  }
  return (
    <div className={'bubble ' + message.role}>
      <div>{format(message.content)}</div>
      <div className="stamp">
        {message.time}
        <button onClick={copy} aria-label="Copy message">
          {status || <Copy size={14} />}
        </button>
      </div>
      {message.notice && (
        <div className="notice">
          {message.notice} {retry && <button onClick={retry}>Retry</button>}
        </div>
      )}
    </div>
  )
}
