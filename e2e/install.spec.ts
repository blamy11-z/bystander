import { expect, test } from '@playwright/test';

test('install screen explains iPhone, Android and computer, with the current platform first', async ({ page }) => {
  await page.goto('./#/install');
  await expect(page.getByRole('heading', { name: 'iPhone and iPad' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Android' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Computer' })).toBeVisible();
  await expect(page.locator('.platform.current')).toHaveAttribute('data-platform', 'android');
  await expect(page.getByText(/Add to Home Screen/)).toBeVisible();
});

test('the web app manifest is valid and installable', async ({ page, request }) => {
  await page.goto('./');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();
  const res = await request.get(new URL(href!, page.url()).toString());
  const m = await res.json();
  expect(m.display).toBe('standalone');
  expect(m.theme_color).toBe('#0b0b0c');
  expect(m.icons.some((i: { sizes: string }) => i.sizes === '512x512')).toBe(true);
  expect(m.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
  for (const i of m.icons as { src: string }[]) {
    expect((await request.get(new URL(i.src, new URL(href!, page.url())).toString())).ok()).toBe(true);
  }
});
