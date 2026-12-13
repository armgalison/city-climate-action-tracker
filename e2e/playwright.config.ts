import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const envFile = '../.env';
if (existsSync(envFile)) process.loadEnvFile(envFile);

const apiPort = process.env.API_PORT ?? '3333';
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Starts both apps, or reuses the ones already running locally.
  webServer: [
    {
      command: 'npm run dev:api',
      cwd: '..',
      url: `http://localhost:${apiPort}/api/health`,
      reuseExistingServer: !isCI,
    },
    {
      command: 'npm run dev:web',
      cwd: '..',
      url: 'http://localhost:5173',
      reuseExistingServer: !isCI,
    },
  ],
});
