import { expect, test } from '@playwright/test';

test('home shows test-mode banner and the four main actions', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByTestId('test-mode-banner')).toBeVisible();
  await expect(page.getByRole('button', { name: /emergency/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /practice/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /video/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /settings/i })).toBeVisible();
});

test('emergency button navigates to the emergency screen', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: /emergency/i }).click();
  await expect(page).toHaveURL(/#\/emergency/);
});
