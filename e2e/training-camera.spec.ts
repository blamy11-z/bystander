import { expect, test } from '@playwright/test';

const REF = 97; // see e2e/fixtures/CREDITS.md

test('a full 60-second practice on the camera reports the reference rate', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('./#/training');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByTestId('summary')).toBeVisible({ timeout: 80_000 });
  const avg = Number(await page.getByTestId('avg-rate').textContent());
  expect(avg).toBeGreaterThanOrEqual(REF - 8);
  expect(avg).toBeLessThanOrEqual(REF + 8);
  expect(Number(await page.getByTestId('compressions').textContent())).toBeGreaterThan(60);
});
