import { expect, test } from '@playwright/test';

test('a Public Viewer follows the progress of a city', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('link', { name: /Exampleville.*On track/s }),
  ).toBeVisible();

  await page.getByRole('link', { name: /Greenville.*Off track/s }).click();

  // The list has a heading with this name too, so wait for the one of the page.
  await expect(
    page.getByRole('heading', { name: 'Greenville', level: 1 }),
  ).toBeVisible();
  await expect(page.getByText('Off track')).toBeVisible();
  await expect(page.getByText('25.6% of the baseline')).toBeVisible();
  await expect(page.getByText('Baseline: 500,000 t/year')).toBeVisible();
  await expect(
    page.getByRole('cell', { name: 'Expand bike lane network' }),
  ).toBeVisible();

  await page.getByText('Show as a table').click();
  await expect(page.getByRole('row', { name: /^2035/ })).toBeVisible();
});

test('the chosen language is kept after a reload', async ({ page }) => {
  await page.goto('/cities/greenville');
  await page.getByLabel('Language').selectOption('pt-BR');
  await expect(page.getByText('Fora do caminho')).toBeVisible();

  await page.reload();

  await expect(page.getByText('Fora do caminho')).toBeVisible();
});
