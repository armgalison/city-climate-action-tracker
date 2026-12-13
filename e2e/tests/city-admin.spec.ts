import { expect, test } from '@playwright/test';
import { createCity, signIn } from './admin.js';

test('a City Admin manages actions and the verdict follows', async ({
  page,
}) => {
  await createCity(page, 'Admin City', 1000);

  await page.getByRole('button', { name: 'Add an action' }).click();
  await page.getByLabel('Title').fill('Solar roofs');
  await page.getByLabel('Sector').selectOption('Energy');
  await page.getByLabel('Status').selectOption('Planned');
  await page.getByLabel('CO₂ reduction').fill('999');
  await page.getByLabel('Start year').fill('2099');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell', { name: '999 t/year' })).toBeVisible();

  await page.getByRole('link', { name: 'View the public page' }).click();
  await expect(page.getByText('Off track')).toBeVisible();
  await page.goBack();

  await page.getByRole('button', { name: 'Edit Solar roofs' }).click();
  await page.getByLabel('CO₂ reduction').fill('1000');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell', { name: '1,000 t/year' })).toBeVisible();

  await page.getByRole('link', { name: 'View the public page' }).click();
  await expect(page.getByText('On track')).toBeVisible();
  await page.goBack();

  await page.getByRole('button', { name: 'Delete Solar roofs' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Delete' })
    .click();
  await expect(
    page.getByText('There are no climate actions yet.'),
  ).toBeVisible();
});

test('the admin area needs a session, and signing out ends it', async ({
  page,
}) => {
  await page.goto('/admin/cities/greenville');
  await expect(
    page.getByRole('heading', { name: 'City Admin sign in' }),
  ).toBeVisible();

  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Greenville' })).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByLabel('Password')).toBeVisible();
  await page.goto('/admin/cities');
  await expect(page.getByLabel('Password')).toBeVisible();
});
