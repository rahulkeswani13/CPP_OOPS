import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: 'http://localhost:5222',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: process.env.PLAYWRIGHT_USE_BUILD === '1'
      ? 'npm run preview -- --port 5222 --strictPort'
      : 'npm run dev -- --port 5222 --strictPort',
    url: 'http://localhost:5222',
    reuseExistingServer: process.env.PLAYWRIGHT_USE_BUILD !== '1',
    timeout: 60_000,
  },
});
