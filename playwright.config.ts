import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const fakeCamera = resolve('e2e/fixtures/cpr.mjpeg');

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  expect: { timeout: 8_000 },
  use: { actionTimeout: 10_000, baseURL: 'http://localhost:4173/bystander/', locale: 'en-US' },
  webServer: { command: 'npm run build && npx vite preview --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI, timeout: 180_000 },
  projects: [
    // --mute-audio: the app speaks and ticks during tests; keep the speakers of the machine quiet.
    { name: 'mobile-chrome', testIgnore: /camera\.spec\.ts/, use: { ...devices['Pixel 7'], launchOptions: { args: ['--mute-audio'] } } },
    {
      // A real camera pipeline: Chrome's fake device plays a CC-licensed CPR clip.
      name: 'camera',
      testMatch: /camera\.spec\.ts/,
      use: {
        ...devices['Pixel 7'],
        // Fake capture devices need full Chromium (the headless shell has no media capture).
        channel: 'chromium',
        permissions: ['camera'],
        launchOptions: { args: ['--mute-audio', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${fakeCamera}`] },
      },
    },
  ],
});
