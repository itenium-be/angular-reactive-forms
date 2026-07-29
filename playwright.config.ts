import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// One suite, run against every implementation of the same workshop app.
// Apps are discovered on disk so the config stays green while signal-forms
// has not been written yet.
const APPS = [
  { name: 'reactive-forms', port: 4200 },
  { name: 'signal-forms', port: 4201 },
].filter(app => existsSync(join(__dirname, app.name, 'package.json')));

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    trace: 'on-first-retry',
  },
  projects: APPS.map(app => ({
    name: app.name,
    use: {
      ...devices['Desktop Chrome'],
      baseURL: `http://localhost:${app.port}`,
    },
  })),
  webServer: APPS.map(app => ({
    // Run the Angular CLI via its own binary (Node shebang), inheriting the
    // ambient Node — which must be >=24.15 for Angular 22. Do NOT route this
    // through `bunx`: bun's runtime reports node 24.3.0 and fails that gate.
    command: `./node_modules/.bin/ng serve --port ${app.port}`,
    cwd: app.name,
    url: `http://localhost:${app.port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  })),
});
