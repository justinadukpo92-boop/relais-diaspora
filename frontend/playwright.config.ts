import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  // Les endpoints auth sont throttlés à 10 req/min : une suite complète peut
  // dépasser la fenêtre → 1 retry absorbe le 429 occasionnel.
  retries: 1,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    { name: 'mission-setup', testMatch: /mission\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /auth\.spec\.ts/,
    },
    {
      name: 'client',
      use: {
        ...devices['Desktop Chrome'],
        storageState: './e2e/.auth/client.json',
      },
      testMatch: /(mission|offline)\.spec\.ts/,
      dependencies: ['setup', 'mission-setup'],
    },
    {
      // Enregistrement vidéo démo J8 — skipped sauf si DEMO_VIDEO=1.
      name: 'demo',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /demo-record\.spec\.ts/,
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
