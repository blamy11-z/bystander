import { expect, test } from './test';

test('after one visit the whole app works offline, including the camera coach', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto('./');
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
    }
    return reg.active?.state;
  });
  // The voice of the chosen language is saved in the background.
  await expect(page.locator('html')).toHaveAttribute('data-voice-cached', 'en', { timeout: 60_000 });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: /Emergency/ })).toBeVisible();

  await page.goto('./#/emergency');
  const clip = page.waitForResponse((r) => /\/voice\/[0-9a-f]{8}\.mp3$/.test(r.url()));
  await page.getByRole('button', { name: 'Choking' }).click();
  await expect(page.getByTestId('step-text')).toContainText('Are you choking?');
  expect((await clip).ok(), 'the recorded voice is served offline').toBe(true);

  await page.goto('./#/cpr');
  await expect(async () => {
    const v = Number(await page.getByTestId('rate').textContent());
    expect(v).toBeGreaterThan(80);
  }).toPass({ timeout: 60_000, intervals: [500] });
});
