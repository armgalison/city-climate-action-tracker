import type { Page } from '@playwright/test';

export const ADMIN = { email: 'e2e@example.com', password: 'e2e-password' };

export async function signIn(page: Page) {
  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

/** Signs in and creates a city, so each test changes only its own data. */
export async function createCity(page: Page, name: string, baseline: number) {
  await page.goto('/admin/cities');
  await signIn(page);
  await page.getByRole('button', { name: 'Add a city' }).click();
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Baseline emissions').fill(String(baseline));
  await page.getByLabel('Target year').fill('2100');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('heading', { name }).waitFor();
}
