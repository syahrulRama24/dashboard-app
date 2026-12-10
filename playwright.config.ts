import { defineConfig, devices } from '@playwright/test';

// Uji end-to-end terhadap hasil build (dist/index.html) yang dibuka langsung sebagai file.
export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { trace: 'off', viewport: { width: 1366, height: 900 } },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } }],
});
