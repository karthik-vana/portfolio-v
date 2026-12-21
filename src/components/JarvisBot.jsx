import { lazy, Suspense, useState, useRef, useEffect } from 'react'
import useChat from '../hooks/useChat'
const ChatWindow = lazy(() => import('./ChatWindow'))
export default function JarvisBot({ reduced }) {
  const [open, toggle] = useState(false)
  const [left, snap] = useState(false)
  const [bottom, locate] = useState(22)
  const [seen, mark] = useState(0)
  const chat = useChat()
  const orb = useRef(null),
    drag = useRef(null),
    movie = useRef(null)
  useEffect(() => {
    const v = movie.current
    const update = () => {
      if (open || reduced || document.hidden || navigator.connection?.saveData) v.pause()
      else v.play().catch(() => {})
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      v.pause()
      document.removeEventListener('visibilitychange', update)
    }
  }, [open, reduced])
  function close() {
    toggle(false)
    mark(chat.messages.length - (chat.busy ? 1 : 0))
    orb.current.focus({ preventScroll: true })
  }
  function start(e) {
    if (open || e.button !== 0) return
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const rect = el.getBoundingClientRect()
    drag.current = { x: e.clientX, y: e.clientY, b: innerHeight - rect.bottom, moved: false }
  }
  function move(e) {
    const d = drag.current
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y
    if (Math.hypot(dx, dy) > 6) {
      d.moved = true
      e.currentTarget.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'
    }
  }
  function release(e) {
    const d = drag.current
    e.currentTarget.style.transform = ''
    if (!d?.moved) return
    snap(e.clientX < innerWidth / 2)
    locate(Math.max(12, Math.min(innerHeight - 84, d.b + d.y - e.clientY)))
  }
  return (
    <>
      <button
        ref={orb}
        aria-label="Ask Nova"
        aria-expanded={open}
        className={'orb ' + (left ? 'left ' : '') + (open ? 'inactive' : '')}
        style={{ bottom: 'min(' + bottom + 'px, 100dvh - 82px)' }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerCancel={release}
        onPointerUp={release}
        onClick={(e) => {
          if (!e.detail || !drag.current?.moved) toggle(true)
        }}
      >
        <video
          ref={movie}
          muted
          loop
          playsInline
          poster="/media/orb.webp"
          preload="none"
          aria-hidden="true"
        >
          <source src="/media/orb.mp4" type="video/mp4" />
          <source src="/jarivs.mp4" type="video/mp4" />
        </video>
        <span>Ask Nova</span>
        {chat.messages.length > seen && <i />}
      </button>
      {open && (
        <Suspense
          fallback={
            <button className="loading" onClick={close}>
              Opening Nova…
            </button>
          }
        >
          <ChatWindow left={left} close={close} {...chat} />
        </Suspense>
      )}
    </>
  )
}
