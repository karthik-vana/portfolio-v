import { useEffect, useRef, useState } from 'react'
import {
  Braces,
  CodeXml,
  Database,
  Network,
  Brain,
  AudioWaveform,
  CircuitBoard,
  Layers3,
  ChartNoAxesCombined,
  Cloud,
  Table2,
  Blocks,
  Microscope,
  Box,
  GitBranch,
  FileCode2,
  Sigma,
  Bot,
  ScanEye,
} from 'lucide-react'
import { skills } from '../profile'
import { useInView } from '../hooks/useLenis'

const all = Object.entries(skills).flatMap(([category, names]) =>
  names.split(', ').map((name, i) => ({ name, category, i })),
)
const categories = ['All', ...Object.keys(skills)]
const icons = { 'Hugging Face Transformers': 'huggingface-color.webp', React: 'react.svg' }
const symbols = {
  Languages: [Braces, Database, CodeXml],
  'AI/ML': [Network, Brain, Bot, AudioWaveform, FileCode2, ScanEye],
  Frameworks: [Layers3, CircuitBoard, Blocks],
  Tools: [Table2, Sigma, GitBranch, Box],
  Cloud: [Cloud, Box, Database],
  Viz: [ChartNoAxesCombined, Table2, AudioWaveform],
  Research: [Microscope, Brain, Network],
}
function SymbolMark({ skill }) {
  const set = symbols[skill.category],
    Mark = set[skill.i % set.length]
  return <Mark size={22} strokeWidth={1.4} />
}
const labels = {
  'Hugging Face Transformers': 'Hugging Face',
  'Hyperparameter tuning': 'Model tuning',
  'Technical communication': 'Communication',
  'Research and documentation': 'Documentation',
  'Analytical thinking': 'Analysis',
  'Team collaboration': 'Teamwork',
  'Machine learning': 'ML',
  'Natural language processing': 'NLP',
}

function Field({ items, select, selected, paused }) {
  const field = useRef(null),
    control = useRef(null)
  const visible = useInView(field)
  useEffect(() => {
    const el = field.current
    if (!visible) return
    let frame,
      balls = [],
      width,
      height,
      last = 0,
      held = false
    const start = performance.now()
    const pointer = { x: -500, y: -500 }
    const ctx = el.previousElementSibling.getContext('2d')
    function size() {
      width = el.clientWidth
      height = el.clientHeight
      ctx.canvas.width = width
      ctx.canvas.height = height
      const cols = Math.min(items.length, Math.ceil(Math.sqrt((items.length * width) / height)))
      const rows = Math.ceil(items.length / cols)
      const radius = Math.min(69, 0.46 * Math.min(width / cols, height / rows))
      balls = Array.from(el.children, (node, i) => {
        node.style.width = node.style.height = radius * 2 + 'px'
        return {
          node,
          x:
            (((i % cols) + 0.5) * width) /
              Math.min(cols, items.length - Math.floor(i / cols) * cols) +
            Math.sin(i * 17) * 0.1 * radius,
          y: ((Math.floor(i / cols) + 0.5) * height) / rows + Math.cos(i * 29) * 0.1 * radius,
          r: radius,
          vx: 0.23 * Math.cos(i * 17),
          vy: 0.2 * Math.sin(i * 4),
        }
      })
      draw()
    }
    function draw() {
      ctx.clearRect(0, 0, width, height)
      ctx.beginPath()
      for (const [i, b] of balls.entries()) {
        for (let j = 0; j < i; j++) {
          const a = balls[j]
          if (Math.hypot(a.x - b.x, a.y - b.y) < 3.45 * b.r) {
            ctx.moveTo(b.x, b.y)
            ctx.lineTo(a.x, a.y)
          }
        }
      }
      ctx.strokeStyle = '#f8ebd232'
      ctx.stroke()
      for (const b of balls)
        b.node.style.transform = 'translate3d(' + (b.x - b.r) + 'px,' + (b.y - b.r) + 'px,0)'
    }
    function tick(time) {
      frame = requestAnimationFrame(tick)
      if (time - start < 900 || time - last < 30 || held || el.matches(':focus-within')) return
      last = time
      for (const [i, b] of balls.entries()) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[j],
            dx = a.x - b.x,
            dy = a.y - b.y,
            d = Math.hypot(dx, dy) || 1
          if (d > b.r + a.r + 4) continue
          const push = (b.r + a.r + 4 - d) / 2
          a.x += (dx / d) * push
          a.y += (dy / d) * push
          b.x -= (dx / d) * push
          b.y -= (dy / d) * push
          const impact = Math.min(0, ((a.vx - b.vx) * dx + (a.vy - b.vy) * dy) / d) * 0.97
          a.vx -= (impact * dx) / d
          a.vy -= (impact * dy) / d
          b.vx += (impact * dx) / d
          b.vy += (impact * dy) / d
        }
        const dx = b.x - pointer.x,
          dy = b.y - pointer.y,
          d = Math.hypot(dx, dy)
        if (d < 140 && d > b.r) {
          b.vx += dx * 0.001
          b.vy += dy * 0.001
        }
        b.vx = b.vx * 0.977 + 0.009 * Math.cos(time / 1856 + i)
        b.vy = b.vy * 0.977 + 0.009 * Math.sin(time / 1356 + i)
        b.x += b.vx
        b.y += b.vy
        if (b.x < b.r || b.x > width - b.r) b.vx *= -1
        if (b.y < b.r || b.y > height - b.r) b.vy *= -1
        b.x = Math.max(b.r, Math.min(width - b.r, b.x))
        b.y = Math.max(b.r, Math.min(height - b.r, b.y))
      }
      draw()
    }
    const move = (e) => {
      const r = el.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const leave = () => {
      pointer.x = -500
    }
    const ro = new ResizeObserver(size)
    ro.observe(el)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    const hold = () => {
      held = true
    }
    const release = () => {
      held = false
    }
    el.addEventListener('pointerdown', hold)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    control.current = (stop) => {
      cancelAnimationFrame(frame)
      if (!stop) frame = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(frame)
      control.current = null
      ro.disconnect()
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointerdown', hold)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [items, visible])
  useEffect(() => control.current?.(paused), [items, visible, paused])
  return (
    <div className="map">
      <canvas aria-hidden="true" />
      <div className="field" ref={field}>
        {items.map((s) => (
          <button
            key={s.name}
            aria-pressed={selected === s}
            onClick={() => select(s)}
            className={selected === s ? 'picked' : ''}
            aria-label={s.name}
          >
            {icons[s.name] ? (
              <img width="21" height="21" src={'/' + icons[s.name]} alt="" />
            ) : (
              <SymbolMark skill={s} />
            )}
            {labels[s.name] || s.name}
          </button>
        ))}
      </div>
    </div>
  )
}
const groups = Object.fromEntries(
  categories.map((c) => [c, c === 'All' ? all : all.filter((s) => s.category === c)]),
)
const samples = all.filter(
  (s) =>
    s.i <
    { Languages: 3, 'AI/ML': 9, Frameworks: 9, Tools: 5, Cloud: 4, Viz: 2, Research: 0 }[
      s.category
    ],
)
export default function FloatingSkills({ reduced }) {
  const [group, change] = useState('All')
  const [chosen, pick] = useState(null)
  const [list, toggle] = useState(false)
  const [paused, pause] = useState(false)
  const staticView = list || reduced
  const items = groups[group]
  return (
    <section className="dark skills" id="skills">
      <div className="wrap">
        <div className="eyebrow">
          <b>05</b> Skills
        </div>
        <div className="row">
          <h2>
            My toolkit<span>.</span>
          </h2>
          {!reduced && (
            <div className="actions">
              {!list && (
                <button className="text-link" onClick={() => pause(!paused)}>
                  {paused ? 'Resume' : 'Pause'}
                </button>
              )}
              <button className="text-link" onClick={() => toggle(!list)}>
                {list ? 'Floating view' : 'All skills'}
              </button>
            </div>
          )}
        </div>
        <div className="categories">
          {categories.map((c) => (
            <button
              aria-pressed={group === c}
              onClick={() => {
                change(c === group ? 'All' : c)
                pick(null)
              }}
              key={c}
            >
              {c} <sup>{groups[c].length}</sup>
            </button>
          ))}
        </div>
        <div className="breakdown" role="group" aria-label="Skill count by category">
          {categories.slice(1).map((c, i) => (
            <button
              key={c}
              title={c + ' · ' + groups[c].length}
              aria-label={'Filter ' + c}
              style={{ flex: groups[c].length, '--tone': i }}
              onClick={() => {
                change(group === c ? 'All' : c)
                pick(null)
              }}
              aria-pressed={group === c}
            />
          ))}
        </div>
        <div className="chosen" aria-live="polite">
          {chosen ? (
            <>
              <small>{chosen.category}</small>
              <strong>{chosen.name}</strong>
            </>
          ) : staticView ? (
            'Select a skill to see its category.'
          ) : (
            'Move through the field or select a skill.'
          )}
        </div>
        {staticView ? (
          <div className="all-skills">
            {items.map((s) => (
              <button key={s.name} aria-pressed={chosen === s} onClick={() => pick(s)}>
                {s.name}
              </button>
            ))}
          </div>
        ) : (
          <Field
            items={group === 'All' ? samples : items}
            selected={chosen}
            select={pick}
            paused={paused}
          />
        )}
        {!staticView && group === 'All' && (
          <button className="text-link" onClick={() => toggle(true)}>
            Browse all {all.length} skills →
          </button>
        )}
      </div>
    </section>
  )
}
