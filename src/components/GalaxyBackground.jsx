// Historical component path retained. One instrument moves through the whole story.
import { useEffect, useRef, useState } from 'react'
import { useInView } from '../hooks/useLenis'

const labels = ['Induction coil', 'Neural layers', 'Agent network']
export default function Scene({ story, reduced }) {
  const mount = useRef(null)
  const nearby = useInView(story, '480px')
  const [ready, setReady] = useState(false)
  const [index, setIndex] = useState(0)
  const [enabled, enable] = useState(null)
  const light =
    navigator.connection?.saveData ||
    navigator.deviceMemory <= 2 ||
    navigator.hardwareConcurrency <= 2
  const allowed = enabled ?? !(light || reduced)
  const [failed, fail] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setIndex(Number(e.target.dataset.stage))
      },
      { rootMargin: '-42% 0px -42%' },
    )
    story.current.querySelectorAll('[data-stage]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [story])
  useEffect(() => {
    if (!nearby || !allowed || failed) return
    const el = mount.current,
      scope = story.current
    let dispose,
      alive = true
    const lost = () => {
      if (alive) fail(true)
    }
    import('../scene/instrument')
      .then(({ mountScene }) => {
        if (!alive) return
        dispose = mountScene(el, scope, lost)
        setReady(true)
      })
      .catch(lost)
    return () => {
      alive = false
      dispose?.()
      setReady(false)
    }
  }, [story, nearby, allowed, failed])
  return (
    <div className="stage">
      <div className="machine" ref={mount} aria-hidden="true" />
      {!ready && (
        <svg className="schematic" viewBox="-210 -210 420 420" fill="none" aria-hidden="true">
          {Array.from({ length: 48 }, (_, i) => (
            <ellipse
              key={i}
              rx={70 + index * 14}
              ry={147 - index * 10}
              stroke={i % 8 ? '#373634' : '#e73321'}
              strokeWidth={i % 8 ? 0.65 : 2.5}
              transform={'rotate(' + i * 3.75 + ') translate(' + index * 23 + ' 0)'}
            />
          ))}
          <circle r="179" stroke="currentColor" strokeDasharray="1 6" />
        </svg>
      )}
      <div className="caption">
        <span>
          Fig. 0{index + 1} &nbsp; / &nbsp; {labels[index]}
        </span>
        {!failed && (
          <button onClick={() => enable(!allowed)} aria-pressed={allowed}>
            {allowed ? '2D view' : 'Enable 3D'}
          </button>
        )}
      </div>
    </div>
  )
}
