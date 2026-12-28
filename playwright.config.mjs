import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const HEADLESS_SHELL_CANDIDATES = [
  '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
];

const executablePath = HEADLESS_SHELL_CANDIDATES.find((p) => fs.existsSync(p));

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.mjs/,
  timeout: 30_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    headless: true,
    launchOptions: executablePath ? { executablePath } : undefined,
  },
});
