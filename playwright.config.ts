import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 120000,
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'always' }],
    ['list']
  ],
  use: {
    headless: true,
    navigationTimeout: 60000,
    actionTimeout: 15000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
});
