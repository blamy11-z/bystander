import { expect, test, type Page } from './test';

async function withoutVoice(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    delete w.SpeechRecognition;
    delete w.webkitSpeechRecognition;
  });
}

test('the choice screen offers all nine emergencies and the call button', async ({ page }) => {
  await page.goto('./#/emergency');
  await expect(page.getByRole('heading', { name: 'What happened?' })).toBeVisible();
  await expect(page.getByTestId('scenario-button')).toHaveCount(9);
  await expect(page.getByTestId('call-button')).toBeVisible();
});

test('without speech recognition, choking can be followed to the end with buttons', async ({ page }) => {
  await withoutVoice(page);
  await page.goto('./#/emergency');
  await expect(page.getByTestId('voice-status')).toHaveText(/not available/i);
  await page.getByRole('button', { name: 'Choking' }).click();
  await expect(page.getByTestId('step-counter')).toHaveText('Step 1 of 7');
  await expect(page.getByTestId('step-text')).toContainText('Are you choking?');
  for (let i = 2; i <= 7; i++) {
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByTestId('step-counter')).toHaveText(`Step ${i} of 7`);
  }
  await page.getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(page.getByTestId('step-counter')).toHaveText('Step 6 of 7');
  await expect(page.getByRole('button', { name: 'Open the CPR coach' })).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(page.getByTestId('finished')).toBeVisible();
  await expect(page.getByRole('link', { name: /ERC Guidelines 2025/ })).toHaveAttribute('href', /^https:\/\//);
});

test('in test mode a long hold on the call button only shows a demo note', async ({ page }) => {
  await page.goto('./#/emergency/cpr');
  const before = page.url();
  const box = (await page.getByTestId('call-button').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(2600);
  await page.mouse.up();
  await expect(page.getByTestId('call-note')).toContainText('Demo');
  expect(page.url()).toBe(before);
});

test('a step with a timer shows a running countdown', async ({ page }) => {
  await page.goto('./#/emergency/burns');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByTestId('timer')).toHaveText(/^(20:00|19:5\d)$/);
});

test('an unknown scenario id falls back to the choice screen', async ({ page }) => {
  await page.goto('./#/emergency/nonsense');
  await expect(page.getByRole('heading', { name: 'What happened?' })).toBeVisible();
});

test('steps are read with the recorded neural voice, not the device voice', async ({ page }) => {
  await page.goto('./#/emergency');
  const clip = page.waitForResponse((r) => /\/voice\/[0-9a-f]{8}\.mp3$/.test(r.url()));
  await page.getByRole('button', { name: 'Choking' }).click();
  const res = await clip;
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toMatch(/^audio\/mp(eg|3)/);
});
