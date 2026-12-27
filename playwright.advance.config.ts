import { defineConfig } from '@playwright/test';
import base from './playwright.config';

/** The Advance tier and Night Hive are off in the production build, so their flows run against their own build and port. */
export default defineConfig({
  ...base,
  testIgnore: undefined,
  testMatch: /(advance|night)\.spec\.ts/,
  fullyParallel: true,
  workers: 3,
  use: { ...base.use, baseURL: 'http://localhost:4175', viewport: { width: 390, height: 844 } },
  webServer: {
    command: 'node node_modules/vite/bin/vite.js build --outDir dist-advance && node node_modules/vite/bin/vite.js preview --outDir dist-advance --port 4175 --strictPort',
    env: { VITE_TIERS: 'class1,advance', VITE_GROWNUPS: '1' },
    url: 'http://localhost:4175',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
