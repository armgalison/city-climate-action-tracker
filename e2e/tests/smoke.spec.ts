import { expect, test } from '@playwright/test';

test('the web app loads and reaches the API and database', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'City climate progress' }),
  ).toBeVisible();

  // Through the Vite proxy, as the app does. A redirect means that another
  // program answers on API_PORT.
  const health = await page.request.get('/api/health', { maxRedirects: 0 });
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ status: 'ok' });
});
