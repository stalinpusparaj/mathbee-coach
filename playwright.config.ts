import { defineConfig } from '@playwright/test';

/** Browser flows run against the production build (so the service worker is real). */
export default defineConfig({
  testDir: 'tests/e2e',
  testIgnore: /(advance|night)\.spec\.ts/, // need a build with the Advance tier and Night Hive: playwright.advance.config.ts
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    channel: process.env.PW_CHANNEL ?? 'chromium', // Playwright's bundled browser; set PW_CHANNEL=chrome to use an installed Chrome
    viewport: { width: 1280, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx vite build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    // PW_REUSE=1: several shards share one server that is already running
    reuseExistingServer: !!process.env.PW_REUSE,
    timeout: 120_000,
  },
});
