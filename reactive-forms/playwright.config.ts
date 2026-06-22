import { defineConfig, devices } from '@playwright/test';

// Angular 22 requires Node >=24.15; the dev server is launched with an
// explicit PATH so it doesn't fall back to an older default Node.
const NODE_BIN = `${process.env.HOME}/.nvm/versions/node/v24.17.0/bin`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: `bash -c 'export PATH=${NODE_BIN}:$PATH && npx ng serve --port 4200'`,
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
