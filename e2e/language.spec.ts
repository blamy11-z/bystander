import { expect, test } from './test';

test.describe('a Polish browser', () => {
  test.use({ locale: 'pl-PL' });

  test('starts in English, offers Polish once, and switches the whole app', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('button', { name: /Emergency/ })).toBeVisible();
    const offer = page.getByTestId('lang-offer');
    await expect(offer).toContainText('Bystander mówi po polsku.');
    await offer.getByRole('button', { name: 'Przełącz na polski' }).click();
    await expect(page.getByRole('button', { name: /Nagły wypadek/ })).toBeVisible();
    await expect(page.getByTestId('lang-offer')).toHaveCount(0);

    await page.getByRole('button', { name: /Nagły wypadek/ }).click();
    await page.getByRole('button', { name: 'Zadławienie' }).click();
    await expect(page.getByTestId('step-text')).toContainText('Czy się zadławiłeś?');

    await page.reload();
    await expect(page.getByTestId('step-counter')).toHaveText('Krok 1 z 7');
  });

  test('“No, thanks” keeps English and never asks again', async ({ page }) => {
    await page.goto('./');
    await page.getByTestId('lang-offer').getByRole('button', { name: 'Nie, dziękuję' }).click();
    await expect(page.getByTestId('lang-offer')).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('button', { name: /Emergency/ })).toBeVisible();
    await expect(page.getByTestId('lang-offer')).toHaveCount(0);
  });
});

test('the language menu on the home screen lists all eight languages', async ({ page }) => {
  await page.goto('./');
  const select = page.getByTestId('lang-select');
  await expect(select.locator('option')).toHaveCount(8);
  await select.selectOption('es');
  await expect(page.getByRole('button', { name: /Emergencia/ })).toBeVisible();
  await expect(page.getByTestId('lang-select')).toHaveValue('es');
});
