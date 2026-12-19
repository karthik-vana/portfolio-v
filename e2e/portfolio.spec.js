import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function scan(page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
}

test('anchors, project disclosure, credentials, CV and keyboard', async ({ page, request }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('Karthik Vana')
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#work$/)
  await expect(page.locator('.chapter')).toHaveCount(4)
  for (const c of await page.locator('.chapter').all()) {
    await c.locator('button').click()
    await expect(c.locator('.notes')).toBeVisible()
    await c.locator('button').click()
  }
  await page.getByText('Education', { exact: true }).click()
  await expect(page.getByText(/Jun 2027/)).toBeVisible()
  await page.getByText('Certifications & courses').click()
  await expect(page.getByText(/Gemini for Workspace/)).toBeVisible()
  const cv = await request.get('/Karthik-Vana.pdf')
  expect(cv.headers()['content-type']).toContain('application/pdf')
  expect((await request.get('/api/tts')).status()).toBe(404)
  expect(errors).toEqual([])
  await scan(page)
})

test('responsive sizing, reduced motion and menu', async ({ page }) => {
  await page.goto('/')
  await page.waitForSelector('h1')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [740, 360],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [1920, 1080],
    [2560, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      String(width),
    ).toBe(true)
    await expect(page.locator('.motion')).toHaveCount(0)
    const buttons = await page.locator('.actions').boundingBox()
    expect(buttons.y + buttons.height).toBeLessThan(height)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'Experience', exact: true }).click()
  await expect(page).toHaveURL(/#experience$/)
  await expect(page.locator('.stage')).toHaveCSS('opacity', '0')
  await expect(page.locator('#links')).toBeHidden()
  await expect(page.locator('.poster')).toBeVisible()
  await scan(page)
})

test('Nova streaming, follow-up, rate limit, escape, clear and focus', async ({ page }) => {
  const history = []
  await page.route('**/api/chat', (route) => {
    history.push(route.request().postDataJSON())
    if (history.length === 2)
      return route.fulfill({ status: 429, headers: { 'Retry-After': '30' } })
    return route.fulfill({
      contentType: 'text/event-stream',
      body: 'data: {"text":"Food"}\n\ndata: {"text":"Vision ✨"}\n\ndata: [DONE]\n\n',
    })
  })
  await page.goto('/')
  const launch = page.getByRole('button', { name: 'Ask Nova' })
  await launch.click()
  const input = page.getByLabel('Message Nova')
  await expect(input).toBeFocused()
  await page.getByText('Tell me about FoodVision').click()
  await expect(page.getByText('FoodVision ✨')).toBeVisible()
  await input.fill('What is its stack?')
  await input.press('Enter')
  await expect(page.locator('.assistant').last()).toContainText('TensorFlow')
  await expect(page.locator('.assistant').last()).toContainText('Rate limit')
  expect(history[1].messages.length).toBe(3)
  await scan(page)
  await page.keyboard.press('Escape')
  await expect(launch).toBeFocused()
  await launch.click()
  await expect(page.locator('.assistant')).toHaveCount(2)
  await page.getByRole('button', { name: 'Clear conversation' }).click()
  await expect(page.locator('.assistant')).toHaveCount(0)
})

test('microphone is optional, editable and never sends automatically', async ({ page }) => {
  let sent = 0
  await page.route('**/api/chat', (route) => {
    sent++
    return route.abort()
  })
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {
        this.onresult({ results: [[{ transcript: 'Explore ShopMind' }]] })
        setTimeout(() => this.onend(), 10)
      }
      abort() {
        this.onend()
      }
    }
  })
  await page.goto('/')
  await page.locator('.nova').click()
  await page.getByRole('button', { name: 'Use microphone' }).click()
  const input = page.getByLabel('Message Nova')
  await expect(input).toHaveValue('Explore ShopMind')
  expect(sent).toBe(0)
  await input.fill('ShopMind stack')
  await input.press('Enter')
  await expect(page.locator('.assistant')).toContainText('Streamlit')
  expect(sent).toBe(1)
})

test('WebGL unavailable still shows work', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/#foodvision')
  await expect(page.locator('.poster')).toBeVisible()
  await expect(page.locator('.motion')).toHaveCount(0)
  await expect(page.locator('#foodvision h3')).toContainText('FoodVision')
})

test('live scene is reversible, pausable and handles context loss', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'GPU test uses the Chromium software WebGL adapter')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Pause animation' }).click()
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveAttribute('data-ready', 'true')
  for (const [id, value] of [
    ['credit', 4],
    ['foodvision', 2],
    ['home', 0],
  ]) {
    await page.evaluate(
      (id) => document.getElementById(id).scrollIntoView({ behavior: 'instant', block: 'center' }),
      id,
    )
    await expect
      .poll(async () => Math.round(Number(await canvas.getAttribute('data-step'))))
      .toBe(value)
  }
  await page.getByRole('button', { name: 'Play animation' }).click()
  await canvas.evaluate((el) =>
    el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
  )
  await expect(page.locator('.poster')).toBeVisible()
})
