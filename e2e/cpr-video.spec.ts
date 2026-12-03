import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const REF = 97;

test('without camera permission the coach falls back to the metronome, with no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('./#/cpr');
  await expect(page.getByTestId('camera-status')).toContainText(/camera/i);
  const beat = page.getByTestId('beat-count');
  await expect(beat).toHaveText(/^\d+$/);
  const first = Number(await beat.textContent());
  await expect.poll(async () => Number(await beat.textContent()), { timeout: 5000 }).not.toBe(first);
  await expect(page.getByTestId('call-button')).toBeVisible();
  expect(errors).toEqual([]);
});

test('rescue breaths can be switched on for 30:2', async ({ page }) => {
  await page.goto('./#/cpr');
  const toggle = page.getByRole('switch', { name: /rescue breaths/i });
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await expect(page.getByTestId('beat-total')).toHaveText('/ 30');
});

test('checking a recorded video gives the same rate within ±8/min', async ({ page }) => {
  // Pose detection runs on the CPU (WASM) in headless Chromium, ~0.1–0.2 s per frame while the
  // camera tests run in parallel; on a phone the GPU delegate is several times faster.
  test.setTimeout(300_000);
  await page.goto('./#/video');
  await page.getByTestId('video-input').setInputFiles(resolve('e2e/fixtures/cpr.webm'));
  await expect(page.getByTestId('summary')).toBeVisible({ timeout: 270_000 });
  const avg = Number(await page.getByTestId('avg-rate').textContent());
  expect(avg).toBeGreaterThanOrEqual(REF - 8);
  expect(avg).toBeLessThanOrEqual(REF + 8);
  expect(Number(await page.getByTestId('compressions').textContent())).toBeGreaterThan(20);
});

test('the sample clip is credited', async ({ page }) => {
  await page.goto('./#/video');
  await expect(page.getByText(/CC BY 3\.0/)).toBeVisible();
});
