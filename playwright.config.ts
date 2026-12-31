import { defineConfig, devices } from '@playwright/test';

const pages = { base: 'http://localhost:4391/wolfcliff-labs-site/', root: 'http://localhost:4392/' };

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  workers: process.env['CI'] ? 2 : 4,
  reporter: 'line',
  use: { baseURL: pages.base, trace: 'off' },
  webServer: [
    { command: 'node scripts/serve.mjs dist 4391 /wolfcliff-labs-site/', url: pages.base },
    // The same site as it will be on its own domain, with the mailbox switched on.
    { command: 'node scripts/serve.mjs dist-root 4392 /', url: pages.root },
  ],
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['iPhone 13'], viewport: { width: 375, height: 812 } } },
  ],
});
