import { expect, test } from '@playwright/test';

test('practice explains the setup, counts down and never offers a call', async ({ page }) => {
  await page.goto('./#/training');
  await expect(page.getByRole('heading', { name: 'Practice CPR' })).toBeVisible();
  await expect(page.getByText(/pillow/i).first()).toBeVisible();
  await expect(page.getByTestId('call-button')).toHaveCount(0);
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByTestId('countdown')).toHaveText('3');
  await expect(page.getByTestId('time-left')).toBeVisible({ timeout: 5000 });
  await expect(page.getByTestId('call-button')).toHaveCount(0);
});

test('practice can be finished early and shows a result with Again', async ({ page }) => {
  await page.goto('./#/training');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'Finish' }).click({ timeout: 6000 });
  await expect(page.getByTestId('summary')).toBeVisible();
  await page.getByRole('button', { name: 'Again' }).click();
  await expect(page.getByTestId('countdown')).toBeVisible();
});
