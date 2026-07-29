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
    // Invoke the CLI entry script through the ambient Node — see the README's
    // Node version gate. Do NOT route this through `bunx`: bun's runtime reports
    // node 24.3.0 and fails that gate. Do NOT use `node_modules/.bin/ng` either:
    // that shim is a POSIX symlink here, so it breaks on Windows.
    command: `node node_modules/@angular/cli/bin/ng.js serve --port ${app.port}`,
    cwd: app.name,
    url: `http://localhost:${app.port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  })),
});
