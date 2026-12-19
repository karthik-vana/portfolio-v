import { useState } from 'react'
import Icon from './Icon'
import {
  person,
  experience,
  earlier,
  skills,
  education,
  research,
  certifications,
  achievements,
  community,
} from '../portfolio'

function List({ items }) {
  return (
    <ul className="bullets">
      {items.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
  )
}
function Credentials() {
  return (
    <div className="credentials">
      <details>
        <summary>
          Education
          <Icon name="plus" />
        </summary>
        {education.map((e) => (
          <div className="entry" key={e.title}>
            <strong>{e.title}</strong>
            <p>
              {e.school}
              <br />
              {e.date}
            </p>
          </div>
        ))}
      </details>
      <details>
        <summary>
          Technical skills
          <Icon name="plus" />
        </summary>
        {Object.entries(skills).map(([k, v]) => (
          <div key={k} className="entry">
            <strong>{k}</strong>
            <p>{v}</p>
          </div>
        ))}
      </details>
      <details>
        <summary>
          Certifications & courses
          <Icon name="plus" />
        </summary>
        {certifications.map((c) =>
          c.url ? (
            <a key={c.title} className="line" href={c.url}>
              {c.issuer} · {c.title}
              <Icon name="upRight" />
            </a>
          ) : (
            <div className="line" key={c.title}>
              {c.issuer} · {c.title}
            </div>
          ),
        )}
      </details>
      <details>
        <summary>
          Honours & simulations
          <Icon name="plus" />
        </summary>
        <List items={achievements} />
      </details>
      <details>
        <summary>
          Community & languages
          <Icon name="plus" />
        </summary>
        <List items={[...community, person.languages]} />
      </details>
    </div>
  )
}

export function Profile() {
  return (
    <>
      <section id="experience" className="block wrap">
        <h2>Experience</h2>
        {experience.map((job) => (
          <article className="job" key={job.org}>
            <div className="mono">{job.date}</div>
            <div>
              <h3>{job.org}</h3>
              <div className="role">{job.role}</div>
              <p>{job.text}</p>
            </div>
            <div className="location">{job.place}</div>
          </article>
        ))}
        <details>
          <summary>
            Earlier roles
            <Icon name="plus" />
          </summary>
          {earlier.map((e) => (
            <div key={e.org} className="entry">
              <strong>
                {e.org} · {e.role}
              </strong>
              <p>{e.text}</p>
            </div>
          ))}
        </details>
      </section>
      <section id="research" className="block wrap">
        <h2>
          Research <em>& writing</em>
        </h2>
        {research.map((r) => (
          <a key={r.url} href={r.url} className="paper">
            <div className="mono">
              {r.status}
              <br />
              {r.date}
            </div>
            <div>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              <span>{r.venue}</span>
            </div>
            <Icon name="upRight" size={29} />
          </a>
        ))}
      </section>
      <section id="about" className="block wrap about">
        <div>
          <img
            src="/karthik.webp"
            width="480"
            height="480"
            alt="Karthik Vana"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div>
          <h2>
            About <em>me</em>
          </h2>
          <p>{person.intro}</p>
          <Credentials />
        </div>
      </section>
    </>
  )
}

export function Contact() {
  const [status, set] = useState('Copy email')
  async function copy() {
    try {
      await navigator.clipboard.writeText(person.email)
      set('Copied')
    } catch {
      set('Select the address to copy')
    }
  }
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="mono">Contact</div>
        <h2>
          Let’s <em>talk.</em>
        </h2>
        <div className="address">
          <a href={'mailto:' + person.email}>{person.email}</a>
          <button className="textLink" onClick={copy} aria-live="polite">
            <Icon name="copy" size={16} />
            {status}
          </button>
        </div>
        <div className="footLinks">
          <a href={person.github}>
            GitHub <Icon name="upRight" size={15} />
          </a>
          <a href={person.linkedin}>
            LinkedIn <Icon name="upRight" size={15} />
          </a>
          <a href="/Karthik-Vana.pdf">
            Résumé <Icon name="upRight" size={15} />
          </a>
          <a href="#home">
            Back to top <Icon name="up" size={15} />
          </a>
        </div>
      </div>
    </footer>
  )
}
