import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { github, projects } from '../profile'

function Drawing({ index }) {
  return (
    <svg className="drawing" viewBox="0 0 500 400" fill="none" aria-hidden="true">
      {Array.from({ length: 44 }, (_, i) => {
        const y = 80 + i * 5
        return index % 2 === 0 ? (
          <ellipse
            key={i}
            rx={90 + i * 1.6}
            ry={128 - i * 1.8}
            cx="250"
            cy="200"
            transform={'rotate(' + i * (index === 4 ? 4 : 1.8) + ' 250 200)'}
            stroke={i % 5 ? '#ec493b' : '#fff4da'}
          />
        ) : (
          <path
            key={i}
            d={
              'M20 ' +
              y +
              ' Q120 ' +
              (45 + i * 9) +
              ' 200 ' +
              (y - 42) +
              ' T320 ' +
              (y + Math.cos(i * 0.1) * 60) +
              ' T480 ' +
              (y - 21)
            }
            stroke={i % 6 ? '#ed4b35' : '#fcf3dd'}
          />
        )
      })}
    </svg>
  )
}

export default function Projects() {
  const rail = useRef(null)
  const [index, show] = useState(0)
  function go(i) {
    const el = rail.current
    el.scrollTo({ left: el.children[i].offsetLeft - el.firstChild.offsetLeft })
  }
  return (
    <section className="dark projects" id="projects">
      <div className="wrap">
        <div className="eyebrow">
          <b>04</b> Portfolio
        </div>
        <div className="row">
          <h2>
            Selected work<span>.</span>
          </h2>
          <div className="actions">
            <small aria-live="polite">
              0{index + 1} / 0{projects.length}
            </small>
            <button
              className="circle"
              aria-label="Previous project"
              onClick={() => go((index + projects.length - 1) % projects.length)}
            >
              <ArrowLeft />
            </button>
            <button
              className="circle"
              aria-label="Next project"
              onClick={() => go((index + 1) % projects.length)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          className="rail"
          ref={rail}
          onScroll={(e) => {
            const el = e.currentTarget
            show(Math.round(el.scrollLeft / (el.children[1].offsetLeft - el.firstChild.offsetLeft)))
          }}
          tabIndex="0"
          aria-label="Projects"
          role="region"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault()
              go(
                Math.min(
                  projects.length - 1,
                  Math.max(0, index + (e.key === 'ArrowRight' ? 1 : -1)),
                ),
              )
            }
          }}
        >
          {projects.map((item, i) => (
            <article key={item.name}>
              <div className="project-art">
                {item.image ? (
                  <img loading="lazy" alt="" src={'/media/project-' + item.image + '.webp'} />
                ) : (
                  <Drawing index={i} />
                )}
              </div>
              <div className="project-detail">
                <small>
                  <b>0{i + 1}</b> &nbsp; / &nbsp; {item.field}
                </small>
                <h3>{item.name}</h3>
                <p>{item.text}</p>
                <p className="stack">{item.stack}</p>
                <a
                  className="text-link"
                  href={github + '/' + item.repo}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={index === i ? 0 : -1}
                >
                  View repository <ArrowUpRight size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div className="index">
          {projects.map((p, i) => (
            <button
              className={i === index ? 'active' : ''}
              key={p.name}
              onClick={() => go(i)}
              aria-label={'Show ' + p.name}
              aria-pressed={i === index}
            >
              0{i + 1}
            </button>
          ))}
          <a className="text-link" href={github} target="_blank" rel="noreferrer">
            More on GitHub <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}
