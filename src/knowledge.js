import {
  person,
  projects,
  archive,
  experience,
  earlier,
  skills,
  education,
  certifications,
  community,
  research,
  achievements,
} from './portfolio.js'

const matchingProjects = [
  /shop\s?mind|shop|e-?commerce|chatbot|conversational/i,
  /food|vision|nutrition|image/i,
  /telecom|churn|retention/i,
  /credit|default|risk/i,
]
const roles = [...experience, ...earlier]
  .map((j) => [j.role, j.org, j.date].filter(Boolean).join(' · '))
  .join('\n')
const sections = [
  [
    /email|contact|reach|linkedin|hire|github/i,
    person.email + '\n' + person.linkedin + '\n' + person.github,
  ],
  [
    /education|degree|college|study|studied|m\.?tech|b\.?tech|university/i,
    education.map((e) => e.title + ' · ' + e.school + ' · ' + e.date).join('\n'),
  ],
  [
    /research|publish|paper|publication|goa|blockchain|microgrid|srip|bsaap/i,
    research.map((r) => r.status + ' · ' + r.date + '\n' + r.title + '\n' + r.url).join('\n\n'),
  ],
  [/experience|internship|career|employer|skill union|innomatics|work history|worked/i, roles],
  [/certif|course|oracle|credential/i, certifications.map((c) => c.title).join(' · ')],
  [
    /skill|tech stack|framework|tools|python|machine learning/i,
    Object.values(skills).slice(0, 5).join('\n'),
  ],
  [
    /volunteer|mentor|community|ambassador|languages/i,
    community.join(' ') + '\n' + person.languages,
  ],
  [/award|honour|achievement|hackathon|uidai|scholarship/i, achievements.join('\n')],
  [
    /projects?|built|portfolio|work/i,
    projects.map((p) => p.title + ' — ' + p.summary).join('\n\n'),
  ],
]

export function lookup(messages) {
  const q = messages.at(-1).content
  let matches = projects.filter((_, i) => matchingProjects[i].test(q))
  if (!matches.length && /\b(it|this|that|those|its|they|their|stack|tell me more)\b/i.test(q)) {
    for (const m of messages.slice(0, -1).reverse()) {
      if (m.role !== 'user') continue
      matches = projects.filter((_, i) => matchingProjects[i].test(m.content))
      if (matches.length) break
    }
  }
  if (matches.length)
    return matches
      .map((p) => {
        if (/stack|tools|framework|technolog/i.test(q))
          return p.title + ' uses ' + p.stack.join(', ') + '.'
        if (/link|repo|github|demo/i.test(q))
          return [p.title, p.repo, p.demo].filter(Boolean).join('\n')
        return (
          p.title +
          ' — ' +
          p.summary +
          ' ' +
          p.detail.replace(/^I /, 'Karthik ') +
          '\n' +
          p.stack.join(', ') +
          '\n' +
          p.repo
        )
      })
      .join('\n\n')
  return (
    sections.find(([pattern]) => pattern.test(q))?.[1] ||
    'Karthik Vana is an AI/ML engineer with a background in electrical engineering. Ask about his projects, education, research, experience, skills or contact details.'
  )
}

export function context(messages) {
  const q = messages
    .filter((m) => m.role === 'user')
    .slice(-2)
    .map((m) => m.content)
    .join(' ')
  const general = /projects?|compare|built|work/i.test(q)
  const selected = projects.filter((p, i) => matchingProjects[i].test(q))
  const facts = {
    person,
    education,
    experience,
    earlier,
    projects: (selected.length ? selected : projects).map((p) => ({
      name: p.title,
      summary: p.summary,
      stack: p.stack,
      repo: p.repo,
      demo: p.demo,
      detail: selected.length ? p.detail : undefined,
    })),
    research,
    skills,
  }
  if (general) facts.archive = archive
  if (/certif|credential|course|oracle|google|aws/i.test(q))
    facts.credentials = certifications.map((c) => c.issuer + ' ' + c.title)
  if (/scholar|award|community|volunteer|mentor|hackathon|honou?r|achievement/i.test(q))
    Object.assign(facts, { achievements, community })
  return JSON.stringify(facts)
}
