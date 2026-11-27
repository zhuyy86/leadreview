import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4317';
const launchOptions = process.env.INTAKE_QA_CHROMIUM
  ? { executablePath: process.env.INTAKE_QA_CHROMIUM }
  : {};

export default defineConfig({
  testDir: './tests',
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL, trace: 'retain-on-failure' },
  metadata: { localFixture: true },
  webServer: {
    command: 'node server.mjs',
    url: baseURL,
    env: { PORT: '4317', INTAKE_QA_FIXTURES: '1' },
    reuseExistingServer: false
  },
  projects: [
    { name: 'Desktop Chromium', use: { ...devices['Desktop Chrome'], launchOptions } },
    { name: 'Mobile viewport', use: { ...devices['Pixel 7'], launchOptions }, testMatch: '**/browser.spec.mjs' }
  ]
});
