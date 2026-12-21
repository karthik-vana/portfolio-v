import {
  intro,
  experience,
  education,
  projects,
  skills,
  credentials,
  highlights,
  papers,
  email,
  phone,
  github,
  socials,
} from './profile.js'

const lines = (items) => items.map((x) => '• ' + x).join('\n')
const jobs = experience.map((x) => [x.company, x.role, x.dates].filter(Boolean).join(' · '))
const detail = (p) => p.name + '\n' + p.text + '\n' + p.stack + '\n' + github + '/' + p.repo
const lookup = [
  /shop\s?mind|e-commerce|shopping assistant/i,
  /food\s?vision|food classification/i,
  /telecom|churn/i,
  /credit card/i,
  /uidai|aadhaar/i,
  /covid/i,
  /pizza/i,
  /car price/i,
]
const answers = {
  'About Karthik':
    intro +
    ' He’s pursuing an M.Tech in AI/ML at Avanthi and completed a research fellowship at Goa Institute of Management.',
  Projects:
    'Four featured builds\n' +
    lines(projects.slice(0, 4).map((p) => p.name + ' — ' + p.field)) +
    '\n\nI can also walk you through UIDAI, COVID-19 forecasting, pizza delivery analysis or car pricing.',
  Skills:
    'Karthik works across computer vision, retrieval and predictive modelling.\n' +
    lines([
      'Python, SQL, Pandas and NumPy',
      'TensorFlow, PyTorch, Keras and OpenCV',
      'Scikit-learn, XGBoost and SMOTE',
      'LangChain, LangGraph, Hugging Face and vector databases',
      'Flask, Docker, AWS and GCP',
    ]),
  Experience:
    lines(jobs) + '\nAt GIM, Karthik studied how AI agents can verify each other’s identities.',
  Résumé:
    'Karthik Vana is an AI/ML engineer with an electrical engineering background, an M.Tech in progress and research experience at GIM. His work spans shopping assistants, image classification and risk prediction. Use the download button above for his full CV.',
  Research:
    'Karthik’s SRIP-2026 research fellowship at Goa Institute of Management ran from April to June 2026. He designed an authentication protocol for multi-agent systems and authored a manuscript.' +
    '\n\n' +
    papers[1].title +
    '\n' +
    papers[1].url +
    '\n\nEarlier publication\n' +
    papers[0].title +
    '\n' +
    papers[0].url,
}
export const quick = Object.keys(answers)
export function localReply(input, history = [], fallback = false) {
  const q = input
    .toLowerCase()
    .trim()
    .replace(/[?.!]+$/, '')
  const fixed = quick.find((k) => k.toLowerCase() === q)
  if (fixed) return answers[fixed]
  if (/^(hi|hey|hello|hi nova|hello nova)$/.test(q))
    return 'Hi, I’m Nova. Ask me about Karthik’s projects, research or experience.'
  if (/^(who is karthik( vana)?|tell me about karthik( vana)?|about)$/.test(q))
    return answers[quick[0]]
  if (/^(resume|cv|download resume)$/.test(q)) return answers.Résumé
  if (
    /^(contact|how (can|do) i (reach|contact) (him|karthik)|email|phone|linkedin|github)$/.test(q)
  )
    return [email, phone, socials.LinkedIn, github].join('\n')
  const match = lookup.findIndex((re) => re.test(q))
  const exact = projects.findIndex((p) =>
    [p.name.toLowerCase(), 'tell me about ' + p.name.toLowerCase()].includes(q),
  )
  if (exact >= 0) return detail(projects[exact])
  if (!fallback) return null
  if (match >= 0) return detail(projects[match])
  if (/publication|paper|research|gim|goa|fellow/.test(q)) return answers.Research
  if (/contact|phone|email|linkedin|github|reach/.test(q)) return localReply('contact')
  if (/education|degree|college|stud(y|ies)|scholar/.test(q))
    return lines(education.map((e) => [e.degree, e.school, e.dates, e.detail].join(' · ')))
  if (/credential|certif|courses/.test(q))
    return lines(credentials.map((c) => c.iso + ' · ' + c.name))
  if (/recognition|award|mentor|simulat|languages/.test(q))
    return lines(highlights.map((h) => h.join(' · ')))
  const job = experience.find((e) => q.includes(e.company.toLowerCase().replace(/^the /, '')))
  if (job) return job.company + ' · ' + job.role + '\n' + job.detail.replace(/^I /, 'Karthik ')
  if (/experience|intern|work history|career/.test(q)) return answers.Experience
  if (/projects|portfolio/.test(q)) return answers.Projects
  if (/skills|toolkit/.test(q)) return answers.Skills
  if (/about|who is|background|resume/.test(q)) return answers[quick[0]]
  if (/it\b|that|more|stack|tools|technolog|built|how|link/.test(q)) {
    for (const m of history.slice().reverse()) {
      if (m.role !== 'user') continue
      const i = lookup.findIndex((re) => re.test(m.content))
      if (i >= 0) return detail(projects[i])
      if (/gim|fellow|research/i.test(m.content)) return answers.Research
    }
  }
  return null
}

export function publicProfile() {
  return [
    intro,
    ...education.map((e) => [e.school, e.where, e.dates, e.degree, e.detail].join(' | ')),
    ...experience.map((e, i) => [jobs[i], e.where, e.detail].join(' | ')),
    ...projects.map(detail),
    ...Object.values(skills),
    ...papers.map((p) => Object.values(p).join(' | ')),
    ...credentials.map((c) => c.iso + ' ' + c.name),
    ...highlights.map((h) => h.join(' ')),
    email,
    phone,
    ...Object.values(socials),
  ].join('\n')
}
