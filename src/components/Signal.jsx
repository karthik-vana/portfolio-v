import { useEffect, useRef, useState } from 'react'
import { projects } from '../portfolio'

export default function Signal() {
  const ref = useRef(null)
  const [paused, pause] = useState(false)
  const [ready, setReady] = useState(false)
  const [index, select] = useState(0)
  useEffect(() => {
    const canvas = ref.current
    const stage = canvas.closest('.stage')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const anchors = [...document.querySelectorAll('[data-chapter]')]
    let positions = [],
      animation,
      pending,
      destroy,
      cancelled = false
    let end = 0
    function progress() {
      pending = 0
      const y = window.scrollY
      let step = 0
      for (let i = 1; i < positions.length; i++) {
        const amount = (y - positions[i - 1]) / Math.max(1, positions[i] - positions[i - 1])
        step += Math.min(1, Math.max(0, amount))
      }
      const remaining = (end - y) / canvas.clientHeight
      stage.style.opacity = String(Math.min(1, Math.max(0, (remaining - 0.12) * 1.5)))
      select(Math.round(step))
      canvas.dataset.step = step.toFixed(4)
    }
    function schedule() {
      if (!pending) pending = requestAnimationFrame(progress)
    }
    function measure() {
      end = anchors.at(-1).getBoundingClientRect().bottom + scrollY
      positions = anchors.map(
        (el) =>
          el.getBoundingClientRect().top + scrollY + el.offsetHeight / 2 - canvas.clientHeight / 2,
      )
      progress()
    }
    function fallback() {
      destroy?.()
      destroy = null
      delete canvas.dataset.ready
      setReady(false)
    }
    async function start() {
      fallback()
      if (reduced.matches || navigator.connection?.saveData || navigator.deviceMemory <= 2) return
      try {
        const gl = canvas.getContext('webgl2', {
          alpha: true,
          antialias: false,
          powerPreference: 'low-power',
        })
        if (!gl) return
        const { mount } = await import('../scene/mount')
        if (cancelled || reduced.matches) return
        destroy = mount(canvas, gl, fallback)
        setReady(true)
      } catch {
        fallback()
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(canvas)
    for (const anchor of anchors) observer.observe(anchor)
    window.addEventListener('scroll', schedule, { passive: true })
    reduced.addEventListener('change', start)
    canvas.addEventListener('webglcontextlost', fallback)
    // Let text and the still frame paint before creating a GPU context.
    animation = setTimeout(start, 320)
    return () => {
      cancelled = true
      destroy?.()
      clearTimeout(animation)
      cancelAnimationFrame(pending)
      reduced.removeEventListener('change', start)
      canvas.removeEventListener('webglcontextlost', fallback)
      window.removeEventListener('scroll', schedule)
      observer.disconnect()
    }
  }, [])
  const caption = index ? projects[index - 1].caption : 'Electrical signal'
  return (
    <div className={'stage ' + (index ? 'model' : 'signal')}>
      <div className="field" aria-hidden="true">
        <canvas ref={ref} data-paused={paused} />
        <div
          className="poster"
          style={{
            '--still': 'url(/field-' + index + '.webp)',
            '--compact': 'url(/field-' + index + '-m.webp)',
          }}
        />
      </div>
      <div className="instrument">
        <span className="mono">
          Fig. 0{index + 1} <i /> {caption}
        </span>
        {ready && (
          <button
            className="motion"
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            onClick={() => pause(!paused)}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              {paused ? <path d="M3 1 13 7 3 13z" /> : <path d="M3 2h2v10H3zm6 0h2v10H9z" />}
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
