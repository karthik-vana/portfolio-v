import { chromium } from 'playwright'
import { env } from 'node:process'
import {
  person as me,
  projects,
  experience,
  education,
  research,
  skills,
  certifications,
  achievements,
  community,
} from '../src/portfolio.js'

const browser = await chromium.launch({ channel: env.BROWSER_CHANNEL || undefined })
try {
  const page = await browser.newPage()
  await page.setContent(`<!doctype html><html lang="en"><title>Karthik Vana | AI/ML Engineer</title>
  <style>
    @page{size:A4;margin:12mm 15mm}
    *{box-sizing:border-box}
    body{font:9.45pt/1.29 Arial,sans-serif;color:#263447;margin:0}
    h1,h2,p{margin:0}
    h1{font-size:26pt;letter-spacing:-1.2pt;color:#101c31}
    h2{font-size:9pt;text-transform:uppercase;letter-spacing:1.25pt;border-bottom:1px solid #bfcee2;color:#184a93;padding-bottom:3pt;margin:9pt 0 4pt}
    p+p,div+p{margin-top:4pt}
    a{color:#184a93;text-decoration:underline;text-underline-offset:1.3pt}
    .row{display:flex;align-items:baseline;justify-content:space-between;gap:8pt}
    .row span{white-space:nowrap;font-size:9pt;color:#445775}
    article{margin-top:6pt;break-inside:avoid}
    b,strong{color:#101c31}
    .role{font-size:13pt;color:#184a93}
    .headline{font-size:9pt}
    .projects p{margin-top:5pt}
  </style>
  <body>
  <div class="row"><h1>${me.name}</h1><b class="role">${me.role}</b></div>
  <p class="headline"><a href="mailto:${me.email}">${me.email}</a> &nbsp; / &nbsp;
  <a href="${me.linkedin}">linkedin.com/in/karthik-vana</a> &nbsp; / &nbsp;
  <a href="${me.github}">github.com/karthik-vana</a></p>
  <h2>Experience</h2>
  ${experience.map((j) => `<article><div class="row"><b>${j.org} · ${j.role}</b><span>${j.date}</span></div>${j.text}</article>`).join('')}
  <h2>Selected projects</h2>
  <div class="projects">${projects.map((p) => `<p><b><a href="${p.repo}">${p.title}</a></b> · ${p.stack.join(', ')}<br>${p.summary}</p>`).join('')}</div>
  <h2>Education</h2>
  ${education.map((e) => `<article><div class="row"><b>${e.title}</b><span>${e.date}</span></div>${e.school}</article>`).join('')}
  <p>${achievements[0]}</p>
  <h2>Research & publication</h2>
  ${research.map((p) => `<p><a href="${p.url}">${p.title}</a> · ${p.status} · ${p.venue} · ${p.date}</p>`).join('')}
  <h2>Skills</h2>
  ${Object.entries(skills)
    .slice(0, 5)
    .map(([k, v]) => `<p><b>${k}</b> · ${v}</p>`)
    .join('')}
  <h2>Selected credentials & community</h2>
  <p>${[0, 1, 3].map((i) => `<a href="${certifications[i].url}">${certifications[i].title}</a>`).join(' · ')}</p>
  <p>${achievements[1]} ${community.join(' ')}</p>
  </body></html>`)
  await page.pdf({
    path: 'public/Karthik-Vana.pdf',
    format: 'A4',
    printBackground: true,
    tagged: true,
  })
} finally {
  await browser.close()
}
