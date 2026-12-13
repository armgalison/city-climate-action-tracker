import { defineConfig, devices } from '@playwright/test';
import { ADMIN } from './tests/admin.js';

// Own ports and database, so the tests never touch a running development app.
const API_PORT = '3433';
const WEB_URL = 'http://localhost:5273';
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: WEB_URL, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      // Recreates, migrates and seeds the database before it starts.
      command: 'npm run start:e2e -w backend',
      cwd: '..',
      url: `http://localhost:${API_PORT}/api/health`,
      env: {
        API_PORT,
        DB_NAME: 'climate_tracker_e2e_test',
        ADMIN_EMAIL: ADMIN.email,
        ADMIN_PASSWORD: ADMIN.password,
        // The tests answer for the LLM. Without a key it cannot be called by mistake.
        ANTHROPIC_API_KEY: '',
      },
    },
    {
      command: 'npm run dev -w frontend -- --port 5273',
      cwd: '..',
      url: WEB_URL,
      env: { API_PORT },
    },
  ],
});
