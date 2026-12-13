import { expect, test } from '@playwright/test';
import { createCity } from './admin.js';

const TEXT =
  'The city council approved a $2M investment to convert all street lighting to LED by 2027. The project is currently in the planning phase.';

test('a City Admin reviews an imported action before it is saved', async ({
  page,
}) => {
  await createCity(page, 'Import City', 20_000);
  // Stands in for the LLM, whose answers vary and cost money.
  await page.route('**/api/action-drafts', (route) =>
    route.fulfill({
      json: {
        title: 'LED street lighting conversion',
        sector: 'energy',
        annualReduction: null,
        status: 'planned',
        startYear: 2027,
      },
    }),
  );

  await page.getByRole('button', { name: 'Import from text' }).click();
  await page.getByLabel('Text that describes the action').fill(TEXT);
  await page.getByRole('button', { name: 'Extract action' }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText(TEXT)).toBeVisible();
  await expect(
    dialog.getByText('Not found in the text. Fill it in.'),
  ).toHaveCount(1);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog.getByText('Required')).toBeVisible();

  await dialog.getByLabel('CO₂ reduction').fill('9500');
  await dialog.getByRole('button', { name: 'Save' }).click();

  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole('row', { name: /LED street lighting.*9,500/ }),
  ).toBeVisible();
});

test('the import explains that it needs a key', async ({ page }) => {
  await createCity(page, 'No Key City', 20_000);

  await page.getByRole('button', { name: 'Import from text' }).click();
  await page.getByLabel('Text that describes the action').fill(TEXT);
  await page.getByRole('button', { name: 'Extract action' }).click();

  await expect(page.getByRole('alert')).toContainText(
    'no AI key is configured',
  );
});
