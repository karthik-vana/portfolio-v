import { chromium, firefox, webkit } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { projects, credentials } from '../src/profile.js'

const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
const url = server.resolvedUrls.local[0]
const results = []
let failed = false

async function run(browser, name, width, height, mode) {
  const mobile = width < 800
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: mobile,
    reducedMotion: mode ? 'reduce' : 'no-preference',
  })
  const p = await context.newPage()
  const errors = [],
    requests = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400 && !r.url().includes('/api/chat')) errors.push(r.status() + ' ' + r.url())
  })
  p.on('request', (r) => requests.push(r.url()))
  p.setDefaultTimeout(8500)
  const button = (s) => p.getByRole('button', { name: s, exact: true })
  const click = (s) => button(s).click()
  const go = async (s) => {
    await p
      .locator(s)
      .first()
      .evaluate((e) => e.scrollIntoView({ behavior: 'instant' }))
    await p.waitForTimeout(350)
  }
  const row = { name, width, height, mode: mode ? 'reduced' : 'normal', errors }
  results.push(row)
  try {
    await p.goto(url, { waitUntil: 'domcontentloaded' })
    await p.locator('h1').waitFor()
    await p.evaluate(() => (document.documentElement.style.scrollBehavior = 'auto'))
    await p.waitForTimeout(450)
    assert.equal(await p.locator('.hero h1').textContent(), 'KarthikVana.')
    row.overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.equal(row.overflow, 0)
    assert.equal(await p.locator('.rail article').count(), projects.length)
    assert.equal(await p.locator('.role').count(), 5)
    assert.equal(await p.locator('.hero video').count(), 2)
    if (mobile && !mode) {
      await p.waitForFunction(() => {
        const intro = document.querySelector('.hero video')
        return intro.readyState >= 2 && intro.videoWidth > 0 && intro.currentTime > 0
      })
      await p.waitForLoadState('load')
    }
    if (mode) {
      assert.ok(
        await p
          .locator('.hero video')
          .first()
          .evaluate((v) => v.paused),
      )
      assert.equal(await p.locator('.machine canvas').count(), 0)
      assert.equal(await p.locator('.cert-list .credential').count(), credentials.length)
    }
    if (name === 'chromium' && !mode && width === 1440) {
      await click('Replay intro')
      await p.waitForFunction(() => !document.querySelector('.hero audio').paused)
      await p.waitForTimeout(600)
      row.drift = await p.evaluate(() =>
        Math.abs(
          document.querySelector('.hero video').currentTime -
            document.querySelector('.hero audio').currentTime,
        ),
      )
      assert.ok(row.drift < 0.35)
      await click('Pause intro')
      assert.ok(await p.locator('.hero audio').evaluate((a) => a.paused))
      await click('Play intro')
      await p
        .locator('.hero video')
        .first()
        .evaluate((v) => (v.currentTime = 7.75))
      await p.waitForFunction(
        () => document.querySelector('.film video:nth-child(2)').currentTime > 0.1,
      )
      assert.ok(await p.locator('.hero audio').evaluate((a) => a.paused))
      const r = await p.locator('.orb').boundingBox()
      await p.mouse.move(r.x + 22, r.y + 22)
      await p.mouse.down()
      await p.mouse.move(65, 370, { steps: 6 })
      await p.mouse.up()
      assert.ok((await p.locator('.orb').boundingBox()).x < 100)
      await p.mouse.move(44, 370)
      await p.mouse.down()
      await p.mouse.move(width - 50, height - 48, { steps: 8 })
      await p.mouse.up()
    }
    if (mobile) await click('Menu')
    await p.locator('nav a[href="#journey"]').click()
    await p.waitForURL('**/#journey')
    await go('#experience')
    await p.locator('.role button').nth(1).click()
    assert.ok(await p.locator('#job1').isVisible())
    await go('#research')
    await p.waitForTimeout(300)
    row.scene = (await p.locator('.machine canvas').count()) ? '3D' : '2D'
    if (name === 'chromium' && !mode) {
      await p.locator('.machine canvas').waitFor()
      await click('2D view')
      await p.locator('.schematic').waitFor()
      await click('Enable 3D')
      await p.locator('.machine canvas').waitFor()
    }
    await go('#projects')
    await click('Next project')
    await p.waitForFunction(() => document.querySelector('.index .active').textContent === '02')
    await click('Previous project')
    await p.waitForFunction(() => document.querySelector('.index .active').textContent === '01')
    await p.locator('.rail').focus()
    await p.keyboard.press('ArrowRight')
    await p.waitForFunction(() => document.querySelector('.index .active').textContent === '02')
    await go('#skills')
    await p.locator('.categories button').nth(1).click()
    if (!mode) await click('Pause')
    await click('Python')
    assert.match(await p.locator('.chosen').textContent(), /Python/)
    if (!mode) await click('All skills')
    await p.locator('.categories button').first().click()
    assert.ok((await p.locator('.all-skills button').count()) >= 90)
    await go('#credentials')
    if (!mode) await click('View as list')
    assert.equal(await p.locator('.cert-list a').count(), 11)
    await go('#studio')
    if (!mode && (await button('Pause gallery').count())) await click('Pause gallery')
    const w = await p.locator('.wall img').getAttribute('src')
    await click('Next wallpaper')
    assert.notEqual(await p.locator('.wall img').getAttribute('src'), w)
    await click('Previous wallpaper')
    if (name === 'chromium' && width === 1440) {
      await click('Play music')
      await click('Pause music')
      await click('Unmute car video')
      await click('Mute car video')
    }
    await go('#contact')
    await p.locator('#hello').fill('Hello Karthik')
    assert.equal(
      await p.locator('footer form').evaluate((f) => new URL(f.action).hostname),
      'wa.me',
    )
    assert.equal(await p.locator('footer .socials a').count(), 6)
    await click('Ask Nova')
    await p.locator('.welcome').waitFor()
    await p.locator('.welcome button').nth(1).click()
    await p.locator('.assistant').waitFor()
    await p.waitForFunction(
      () =>
        document.querySelector('[role=log]').ariaBusy === 'false' ||
        document.querySelector('[role=log]').getAttribute('aria-busy') === 'false',
    )
    assert.match(await p.locator('.assistant').innerText(), /FoodVision/)
    await click('Tools')
    assert.ok((await p.locator('dialog a[download]').count()) > 0)
    await click('Karthik’s card')
    assert.equal(await p.locator('.card a').count(), 7)
    await click('Clear conversation')
    await p.route('**/api/chat', (r) => r.fulfill({ status: 503, body: '' }))
    await p.locator('textarea').fill('Explain FoodVision')
    await click('Send message')
    await p.locator('.notice').waitFor()
    assert.match(await p.locator('.assistant').textContent(), /ResNet50/)
    await p.route('**/api/chat', (r) =>
      r.fulfill({
        contentType: 'application/x-ndjson',
        body: '{"text":"Streaming "}\n{"text":"reply"}\n{"done":true}\n',
      }),
    )
    await click('Retry')
    await p.getByText('Streaming reply', { exact: true }).waitFor()
    await p.keyboard.press('Escape')
    await p.locator('dialog').waitFor({ state: 'detached' })
    if (name === 'chromium' && width === 1440) {
      const audit = await new AxeBuilder({ page: p })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      row.accessibility = audit.violations.map((v) => [
        v.id,
        v.nodes.map((n) => n.target).slice(0, 5),
      ])
      assert.equal(row.accessibility.length, 0)
      const download = p.waitForEvent('download')
      await p.locator('a[download]').first().click()
      assert.match((await download).suggestedFilename(), /cv_ .2..pdf/i)
      await p.evaluate(() => {
        window.SpeechRecognition = class {
          start() {
            this.onresult({ results: [[{ transcript: 'Tell me about GIM' }]] })
            this.onend()
          }
          stop() {}
          abort() {}
        }
      })
      await click('Ask Nova')
      await click('Voice input')
      await p.waitForFunction(
        () => document.querySelector('textarea').value === 'Tell me about GIM',
      )
      await click('Close Nova')
      await p.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : get.call(this, name, ...args)
        }
      })
      await p.reload({ waitUntil: 'domcontentloaded' })
      await go('#journey')
      await p.waitForTimeout(500)
      assert.equal(await p.locator('.machine canvas').count(), 0)
      assert.ok(await p.locator('.schematic').isVisible())
    }
    assert.ok(!requests.some((s) => s.includes('api.groq.com') || s.endsWith('/api/tts')))
    assert.equal(errors.length, 0)
    row.pass = true
  } catch (e) {
    failed = true
    row.failure = e.message.slice(0, 680)
    row.at = e.stack?.split('\n').find((x) => x.includes('browser.mjs'))
  } finally {
    console.log(JSON.stringify(row))
    await context.close()
  }
}
try {
  const matrix = {
    chromium: [
      [1440, 900, false],
      [390, 844, false],
      [320, 640, true],
      [768, 1024, true],
      [1920, 1080, true],
      [2560, 1440, true],
    ],
    webkit: [
      [390, 844, false],
      [1366, 768, true],
    ],
    firefox: [
      [1366, 768, true],
      [412, 915, false],
    ],
  }
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(matrix)) {
    let browser
    try {
      browser = await { chromium, webkit, firefox }[name].launch(
        name === 'chromium' ? { args: ['--enable-unsafe-swiftshader'] } : {},
      )
      console.log(name, browser.version())
      for (const test of matrix[name]) await run(browser, name, ...test)
    } catch (e) {
      console.error(name, e.message.slice(-500))
      failed = true
    } finally {
      await browser?.close()
    }
  }
} finally {
  await server.close()
}
if (failed) process.exitCode = 1
