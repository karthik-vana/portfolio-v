import { useRef, useState, lazy, Suspense } from 'react'
import Icon from './Icon'

const Conversation = lazy(() => import('./Conversation'))
export default function Nova() {
  const dialog = useRef(null)
  const launcher = useRef(null)
  const [started, start] = useState(false)
  const [open, setOpen] = useState(false)
  function show() {
    start(true)
    setOpen(true)
    dialog.current.showModal()
  }
  return (
    <>
      <button
        ref={launcher}
        className="nova pill"
        onClick={show}
        aria-haspopup="dialog"
        aria-label="Ask Nova"
      >
        <span className="orb" />
        <span>Ask Nova</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Nova · Portfolio assistant"
        onClose={() => {
          setOpen(false)
          launcher.current.focus({ preventScroll: true })
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <Suspense
          fallback={
            <button className="pill" onClick={() => dialog.current.close()}>
              Close <Icon name="close" />
            </button>
          }
        >
          {started && <Conversation open={open} close={() => dialog.current.close()} />}
        </Suspense>
      </dialog>
    </>
  )
}
