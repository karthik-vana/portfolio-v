import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { education, experience, cv, book, projects } from '../src/profile.js'

test('original public paths and bytes', () => {
  const records = JSON.parse(readFileSync('tests/public.json', 'utf8'))
  for (const [path, hash] of Object.entries(records)) {
    assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), hash, path)
  }
  for (const path of [
    cv,
    book,
    ...[...education, ...experience].map((x) => '/' + x.logo),
    ...projects.filter((p) => p.image).map((p) => '/media/project-' + p.image + '.webp'),
  ]) {
    assert.ok(existsSync('public' + path), path)
  }
})
test('production styles use same-origin font files allowed by the Vercel policy', () => {
  if (!existsSync('dist/assets')) return
  const styles = readdirSync('dist/assets').filter((file) => file.endsWith('.css'))
  assert.ok(styles.length)
  for (const file of styles) {
    const css = readFileSync('dist/assets/' + file, 'utf8')
    for (const [rule] of css.matchAll(/@font-face\s*\{[^}]*\}/gi)) {
      assert.ok(!/url\(\s*['"]?data:/i.test(rule), 'Inline font in ' + file)
    }
  }
})
test('no client keys, provider requests or spoken responses in source and build', () => {
  for (const d of ['src', 'dist/assets']) {
    if (!existsSync(d)) continue
    for (const file of readdirSync(d, { recursive: true }).filter((f) => /\.(js|jsx)$/.test(f))) {
      const code = readFileSync(d + '/' + file, 'utf8')
      assert.ok(
        !/gsk_[a-z0-9]{12}|GROQ_API_KEY|api\.groq\.com|speechSynthesis|SpeechSynthesisUtterance|\/api\/tts/i.test(
          code,
        ),
        file,
      )
    }
  }
})
