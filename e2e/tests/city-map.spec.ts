import { expect, type Page, test } from '@playwright/test';
import { signIn } from './admin.js';

const place = {
  id: 'relation/1',
  name: 'Map City',
  displayName: 'Map City, Testland',
  bounds: { south: -0.1, north: 0.1, west: -0.2, east: 0.2 },
  boundary: [
    [
      [
        [-0.1, -0.05],
        [0.1, -0.05],
        [0.1, 0.05],
        [-0.1, 0.05],
        [-0.1, -0.05],
      ],
    ],
  ],
};

const TILE = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#0a0"/></svg>',
);

/** OpenStreetMap runs on donations, so the tests never call it. */
async function fakeOpenStreetMap(page: Page) {
  await page.route('**/api/places?*', (route) =>
    route.fulfill({ json: [place] }),
  );
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({
      body: TILE,
      contentType: 'image/svg+xml',
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
}

test('the map chosen for a new city is saved and shown to the public', async ({
  page,
}) => {
  await fakeOpenStreetMap(page);
  await page.goto('/admin/new-city');
  await signIn(page);

  await page.getByLabel('City to find').fill('map city');
  await page.getByRole('button', { name: 'Find' }).click();
  await page.getByLabel(place.displayName).check();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue(
    'Map City',
  );
  await page.getByLabel('Baseline emissions').fill('1000');
  await page.getByLabel('Target year').fill('2100');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: 'Map City' })).toBeVisible();

  const map = page.getByAltText('Map of Map City');
  for (const address of ['/', '/cities/map-city']) {
    await page.goto(address);
    await expect(map).toBeVisible();
    // The outline over the tile, at the center, proves that both were drawn.
    await expect
      .poll(() =>
        map.evaluate((image: HTMLImageElement) => {
          const canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          const at = (x: number, y: number) =>
            [...context.getImageData(x, y, 1, 1).data].slice(0, 3).join();
          return {
            size: `${canvas.width}x${canvas.height}`,
            corner: at(2, 2),
            outlined: at(320, 160) !== at(2, 2),
          };
        }),
      )
      .toEqual({ size: '640x320', corner: '0,170,0', outlined: true });
  }
  await expect(
    page.getByRole('link', { name: '© OpenStreetMap' }),
  ).toBeVisible();
});
