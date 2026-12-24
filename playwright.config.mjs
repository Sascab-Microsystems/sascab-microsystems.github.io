// Quality gate: every page loads clean, every control works, layouts hold at three widths.
import { defineConfig } from '@playwright/test';
const gl = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
export default defineConfig({
  testDir: 'tests',
  timeout: 90000,
  workers: 4,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', launchOptions: { args: gl } },
  webServer: { command: 'node tools/serve.mjs 4173', url: 'http://localhost:4173', reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
});
