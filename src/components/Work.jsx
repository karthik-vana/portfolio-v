import { useState } from 'react'
import Icon from './Icon'
import { projects, archive, person } from '../portfolio'

export function Hero() {
  return (
    <section id="home" className="hero" data-chapter aria-label="Introduction">
      <div className="wrap">
        <div className="eyebrow mono">
          <svg
            aria-hidden="true"
            viewBox="0 0 40 24"
            width="38"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M1 12h6l3-6 5 15L21 2l5 15 4-10 3 5h6" />
          </svg>
          {person.role}
        </div>
        <h1>
          {person.name}
          <span>.</span>
        </h1>
        <p>
          From signals to <em>systems.</em>
        </p>
        <div className="actions">
          <a className="pill fill" href="#work">
            View projects <Icon name="down" size={17} />
          </a>
          <a className="pill" href="/Karthik-Vana.pdf" download>
            Résumé <Icon name="download" size={17} />
          </a>
        </div>
      </div>
      <div className="rail">
        <div className="socials">
          <a href={person.github} aria-label="GitHub">
            <Icon name="github" size={22} />
          </a>
          <a href={person.linkedin} aria-label="LinkedIn">
            <Icon name="linkedin" size={21} />
          </a>
          <a href={'mailto:' + person.email} aria-label="Email Karthik">
            <Icon name="mail" size={21} />
          </a>
        </div>
        <a className="scroll mono" href="#work">
          <span />
          Scroll to explore
        </a>
      </div>
    </section>
  )
}

function Chapter({ p, i }) {
  const [expanded, expand] = useState(false)
  return (
    <article className="chapter wrap" id={p.id} data-chapter>
      <div className="copy">
        <div className="mono number">
          <span>0{i + 1} / 04</span> {p.category}
        </div>
        <h3>{p.title}</h3>
        <p>{p.summary}</p>
        <ul className="stack">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="links">
          <button
            className="pill"
            aria-expanded={expanded}
            aria-controls={p.id + '-info'}
            onClick={() => expand(!expanded)}
          >
            {expanded ? 'Less detail' : 'Project notes'}{' '}
            <Icon name={expanded ? 'close' : 'plus'} size={16} />
          </button>
          <a className="textLink" href={p.repo}>
            GitHub <Icon name="upRight" size={15} />
          </a>
        </div>
        <div className="notes" id={p.id + '-info'} hidden={!expanded}>
          <p>{p.detail}</p>
          <div className="links">
            {p.demo && (
              <a className="textLink" href={p.demo}>
                Open demo <Icon name="upRight" size={15} />
              </a>
            )}
            <a className="textLink" href={p.repo + '/' + p.file}>
              {p.evidence}
              <Icon name="upRight" size={15} />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
export function Work() {
  return (
    <section id="work" aria-label="Selected projects" tabIndex={-1}>
      <div className="workHead wrap">
        <h2>
          Selected <em>work</em>
        </h2>
        <nav aria-label="Project index">
          {projects.map((p, i) => (
            <a key={p.id} href={'#' + p.id} aria-label={p.title}>
              0{i + 1}
            </a>
          ))}
        </nav>
      </div>
      {projects.map((p, i) => (
        <Chapter key={p.id} p={p} i={i} />
      ))}
    </section>
  )
}

export function More() {
  return (
    <details className="more wrap">
      <summary>
        More projects <Icon name="plus" />
      </summary>
      {archive.map((p) => (
        <a className="line" href={p.url} key={p.title}>
          {p.title}
          <Icon name="upRight" />
        </a>
      ))}
      <a className="line" href={person.github + '?tab=repositories'}>
        All repositories <Icon name="upRight" />
      </a>
    </details>
  )
}
