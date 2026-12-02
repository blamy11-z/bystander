import { expect, test } from '@playwright/test';

test('language can be switched to Russian', async ({ page }) => {
  await page.goto('./#/settings');
  await page.getByLabel('Language').selectOption('ru');
  await expect(page.getByRole('heading', { name: 'Настройки' })).toBeVisible();
});

test('choosing a country shows its emergency number', async ({ page }) => {
  await page.goto('./#/settings');
  await page.getByLabel('Country').selectOption('US');
  await expect(page.getByTestId('emergency-number')).toHaveText('911');
  await page.getByLabel('Country').selectOption('PL');
  await expect(page.getByTestId('emergency-number')).toHaveText('112');
});

test('turning test mode off needs a second, explicit confirmation', async ({ page }) => {
  await page.goto('./#/settings');
  await page.getByRole('button', { name: /enable real calls/i }).click();
  await expect(page.getByTestId('test-mode-banner')).toBeVisible();
  await page.getByRole('button', { name: /yes, real calls/i }).click();
  await expect(page.getByTestId('test-mode-banner')).toHaveCount(0);
  await page.getByRole('button', { name: /back to test mode/i }).click();
  await expect(page.getByTestId('test-mode-banner')).toBeVisible();
});
