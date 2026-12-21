import { useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Pause, Play } from 'lucide-react'
import Scene from './GalaxyBackground'
import { book, education, experience, credentials, papers, highlights } from '../profile'
import { useInView } from '../hooks/useLenis'

export function Journey({ reduced }) {
  const story = useRef(null)
  return (
    <section id="journey" ref={story} className="journey paper">
      <Scene story={story} reduced={reduced} />
      <div className="chapters">
        <article data-stage="0" className="chapter">
          <div className="eyebrow">
            <b>01</b> Education
          </div>
          <h2>
            It started
            <br />
            with circuits<span>.</span>
          </h2>
          <p className="lead interactive-about" tabIndex="0">
            {'At Raghu, I studied how electricity moves through a microgrid. Today I’m studying how information moves through a neural network.'
              .split(' ')
              .map((word, i) => (
                <span key={i} style={{ '--i': i }}>
                  {word}{' '}
                </span>
              ))}
          </p>
          {education.map((s) => (
            <div className="school" key={s.school}>
              <img loading="lazy" src={'/' + s.logo} alt="" width="58" height="58" />
              <div>
                <small>{s.dates}</small>
                <h3>{s.degree}</h3>
                <p>
                  {s.school}, {s.where}
                </p>
                <p>{s.detail}</p>
              </div>
            </div>
          ))}
        </article>
        <article data-stage="1" className="chapter" id="experience">
          <div className="eyebrow">
            <b>02</b> Experience
          </div>
          <h2>
            Learning
            <br />
            from data<span>.</span>
          </h2>
          <p className="lead">
            I went from preparing datasets to building vision models and retrieval pipelines, then
            to studying how AI agents work together.
          </p>
          <Roles />
        </article>
        <article data-stage="2" className="chapter" id="research">
          <div className="eyebrow">
            <b>03</b> Research & publication
          </div>
          <h2>
            Can agents
            <br />
            trust each other<span>?</span>
          </h2>
          <p className="lead">
            When two AI agents exchange a message, how does each know who’s on the other end? At Goa
            Institute of Management, I worked on a way for agents to verify each other’s identities.
          </p>
          {papers
            .slice()
            .reverse()
            .map((p) => (
              <a className="paper-link" href={p.url} key={p.title} target="_blank" rel="noreferrer">
                <div>
                  <small>{p.status}</small>
                  <h3>{p.title}</h3>
                  <p>{p.note}</p>
                </div>
                <ArrowUpRight />
              </a>
            ))}
        </article>
      </div>
    </section>
  )
}
function Roles() {
  const [selected, set] = useState(0)
  return experience.map((e, i) => (
    <div className="role" key={e.company}>
      <button
        aria-expanded={selected === i}
        aria-controls={'job' + i}
        onClick={() => set(selected === i ? -1 : i)}
      >
        <img src={'/' + e.logo} loading="lazy" alt="" width="62" height="48" />
        <span>
          <strong>{e.company}</strong>
          <span>
            {e.role}
            {i === 0 ? ' · SRIP-2026' : ''}
          </span>
        </span>
        <ChevronDown size={18} />
      </button>
      <div id={'job' + i} hidden={i !== selected}>
        <small>{[e.dates, e.where].filter(Boolean).join(' · ')}</small>
        <p>{e.detail}</p>
      </div>
    </div>
  ))
}

function Credential({ item: c, clone }) {
  const El = c.link ? 'a' : 'div'
  return (
    <El
      className="credential"
      href={c.link}
      target={c.link ? '_blank' : undefined}
      rel={c.link ? 'noreferrer' : undefined}
      tabIndex={clone ? -1 : undefined}
    >
      <small>
        {c.iso}
        {c.restricted ? ' · May require sign-in' : ''}
      </small>
      <strong>{c.name}</strong>
      {c.link && <ArrowUpRight size={18} />}
    </El>
  )
}

export function CertificationsSection({ reduced }) {
  const [paused, toggle] = useState(false)
  const [list, setList] = useState(false)
  const ref = useRef(null)
  const visible = useInView(ref)
  const staticView = list || reduced
  return (
    <section id="credentials" className="credentials paper" ref={ref}>
      <div className="wrap">
        <div className="eyebrow">
          <b>06</b> Certificates & courses
        </div>
        <div className="row">
          <h2>
            Credentials<span>.</span>
          </h2>
          <div className="actions">
            {!staticView && (
              <button
                className="circle"
                aria-label={paused ? 'Resume certificates' : 'Pause certificates'}
                onClick={() => toggle(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            )}
            {!reduced && (
              <button className="text-link" onClick={() => setList(!list)}>
                {list ? 'Show carousel' : 'View as list'}
              </button>
            )}
          </div>
        </div>
      </div>
      {staticView ? (
        <div className="wrap cert-list">
          {credentials.map((item) => (
            <Credential key={item.name} item={item} />
          ))}
        </div>
      ) : (
        <div
          className={'belts ' + (paused || !visible ? 'freeze' : '')}
          onFocusCapture={(e) => {
            if (e.target.matches(':focus-visible')) {
              const name = e.target.innerText
              setList(true)
              requestAnimationFrame(() =>
                Array.from(document.querySelectorAll('.cert-list a'))
                  .find((a) => a.innerText === name)
                  ?.focus(),
              )
            }
          }}
        >
          {[credentials.slice(0, 7), credentials.slice(7)].map((row, i) => (
            <div className="belt" key={i}>
              {[false, true].map((clone) => (
                <div aria-hidden={clone} key={String(clone)}>
                  {row.map((item) => (
                    <Credential key={item.name} item={item} clone={clone} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="wrap honours">
        <div>
          <h3>
            Recognition
            <br />& community
          </h3>
          <a className="text-link" href={book} target="_blank" rel="noreferrer">
            Portfolio PDF <ArrowUpRight size={16} />
          </a>
        </div>
        <div>
          {highlights.map(([title, text]) => (
            <div className="honour" key={title}>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
