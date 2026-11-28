import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import { defineConfig, devices } from '@playwright/test'
import { config as loadEnv } from 'dotenv'

// Local convenience only. Real environment variables always win because
// dotenv does not override existing values.
loadEnv({ path: '.env.test', quiet: true })
loadEnv({ path: '.env', quiet: true })

const uiBaseUrl =
  process.env.UI_BASE_URL ||
  process.env.BASE_URL ||
  'http://127.0.0.1:5173'
const hasEvaluatorUiUrl = Boolean(
  process.env.UI_BASE_URL || process.env.BASE_URL,
)

const jsonOutputFile = resolve(
  process.env.PLAYWRIGHT_JSON_OUTPUT_FILE || 'test-results/results.json',
)
mkdirSync(dirname(jsonOutputFile), { recursive: true })

const localChannel = process.env.PLAYWRIGHT_CHANNEL?.trim()

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results/artifacts',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: true,
  reporter: [
    ['list'],
    ['json', { outputFile: jsonOutputFile }],
  ],
  use: {
    baseURL: uiBaseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Optional escape hatch for machines where the Playwright browser
        // download is blocked. Evaluation uses bundled Chromium.
        ...(localChannel ? { channel: localChannel } : {}),
      },
    },
  ],
  // The evaluator starts both servers and supplies UI_BASE_URL/BASE_URL.
  // Only start a local UI server when no evaluator URL is present.
  webServer: hasEvaluatorUiUrl
    ? undefined
    : {
        command: 'npm start',
        url: uiBaseUrl,
        reuseExistingServer: true,
        timeout: 120_000,
      },
})
