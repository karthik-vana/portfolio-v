import { defineConfig } from '@playwright/test'
import { env } from 'node:process'

export default defineConfig({
  testDir: 'e2e',
  timeout: 45000,
  workers: 1,
  use: { baseURL: env.TEST_URL || 'http://127.0.0.1:4180', reducedMotion: 'reduce' },
  webServer: env.TEST_URL
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4180',
        port: 4180,
        reuseExistingServer: true,
      },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        channel: env.BROWSER_CHANNEL || undefined,
        launchOptions: { args: ['--enable-unsafe-swiftshader'] },
      },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
})
