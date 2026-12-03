import { expect, test } from '@playwright/test';

// Reference: 97/min, measured independently of MediaPipe (see e2e/fixtures/CREDITS.md).
const REF = 97;

test('the live coach measures the rate from the camera within ±8/min', async ({ page }) => {
  await page.goto('./#/cpr');
  const rate = page.getByTestId('rate');
  await expect(async () => {
    const v = Number(await rate.textContent());
    expect(v).toBeGreaterThanOrEqual(REF - 8);
    expect(v).toBeLessThanOrEqual(REF + 8);
  }).toPass({ timeout: 45_000, intervals: [500] });
  await expect(page.getByTestId('camera-status')).toBeHidden();
});
