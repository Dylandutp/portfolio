import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4323/portfolio/';

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL,
    viewport: { width: 1280, height: 720 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4323',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: 'chrome',
      use: {
        browserName: 'chromium',
        channel: process.env.CI ? undefined : 'chrome',
        launchOptions: { args: ['--use-angle=swiftshader'] },
      },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
