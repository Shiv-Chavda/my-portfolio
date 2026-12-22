import { defineConfig } from '@playwright/test';
const url = 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  use: {
    baseURL: url,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    viewport: { width: 1366, height: 840 },
  },
  webServer: { command: 'npm run build && npm run preview -- --host 127.0.0.1 --strictPort', url },
});
