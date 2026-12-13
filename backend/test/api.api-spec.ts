import { FakeModel } from '@nestjs/ai/testing';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { DataSource } from 'typeorm';
import { seed } from '../src/database/seed.js';
import { ADMIN, createTestApp } from './create-test-app.js';

const draft = {
  title: 'LED street lighting conversion',
  sector: 'energy',
  annualReduction: 9500,
  status: 'planned',
  startYear: 2027,
};
const city = { name: 'São Paulo', baselineEmissions: 1000, targetYear: 2040 };

describe('API', () => {
  let app: NestFastifyApplication;
  let cookie: string;

  type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
  const send = async (
    method: Method,
    url: string,
    payload?: object,
    headers: Record<string, string> = { cookie },
  ) => {
    const response = await app.inject({
      method,
      url: `/api${url}`,
      payload,
      headers,
    });
    return {
      status: response.statusCode,
      headers: response.headers,
      body: response.body ? response.json<unknown>() : undefined,
    };
  };

  beforeAll(async () => {
    app = await createTestApp(new FakeModel([{ object: draft }]));
    const login = await send('POST', '/auth/login', ADMIN, {});
    cookie = String(login.headers['set-cookie']).split(';', 1)[0] ?? '';
  }, 30_000);

  afterAll(() => app?.close());

  describe('session', () => {
    it('sets a cookie that scripts cannot read', async () => {
      const login = await send('POST', '/auth/login', ADMIN, {});

      expect(login).toMatchObject({
        status: 200,
        body: { email: ADMIN.email },
      });
      expect(String(login.headers['set-cookie'])).toMatch(
        /^session=.+; Max-Age=28800; Path=\/api; HttpOnly; SameSite=Lax$/,
      );
      expect((await send('GET', '/auth/me')).body).toEqual({
        email: ADMIN.email,
      });
    });

    it.each([
      { ...ADMIN, password: 'wrong' },
      { ...ADMIN, email: 'nobody@example.com' },
    ])('rejects wrong credentials', async (credentials) => {
      expect(await send('POST', '/auth/login', credentials, {})).toMatchObject({
        status: 401,
        body: { code: 'INVALID_CREDENTIALS' },
      });
    });

    it('clears the cookie on logout', async () => {
      const logout = await send('POST', '/auth/logout');

      expect(logout.status).toBe(204);
      expect(String(logout.headers['set-cookie'])).toMatch(/^session=;/);
    });
  });

  describe('access', () => {
    const id = '00000000-0000-4000-8000-000000000000';

    it.each<[Method, string]>([
      ['GET', '/auth/me'],
      ['POST', '/cities'],
      ['PUT', '/cities/greenville'],
      ['POST', '/cities/greenville/actions'],
      ['PUT', `/cities/greenville/actions/${id}`],
      ['DELETE', `/cities/greenville/actions/${id}`],
      ['POST', '/action-drafts'],
      ['GET', '/places?q=Oslo'],
    ])('closes %s %s to the public', async (method, url) => {
      expect((await send(method, url, undefined, {})).status).toBe(401);
      expect(
        (await send(method, url, undefined, { cookie: 'session=forged' }))
          .status,
      ).toBe(401);
    });

    it.each([
      '/health',
      '/cities',
      '/cities/greenville',
      '/cities/greenville/actions',
      '/cities/greenville/progress',
    ])('opens GET %s to the public', async (url) => {
      expect((await send('GET', url, undefined, {})).status).toBe(200);
    });
  });

  describe('cities', () => {
    it('keeps the address when a city is renamed', async () => {
      const created = await send('POST', '/cities', city);
      expect(created).toMatchObject({
        status: 201,
        body: { ...city, slug: 'sao-paulo' },
      });

      const renamed = { ...city, name: 'Sampa' };
      expect(await send('PUT', '/cities/sao-paulo', renamed)).toMatchObject({
        status: 200,
        body: { ...renamed, slug: 'sao-paulo' },
      });
    });

    it('rejects a name that is taken', async () => {
      expect(
        await send('POST', '/cities', { ...city, name: 'GREENVILLE' }),
      ).toMatchObject({ status: 409, body: { code: 'CITY_NAME_TAKEN' } });
    });

    it('rejects a target year that is not in the future', async () => {
      expect(
        await send('POST', '/cities', { ...city, targetYear: 2026 }),
      ).toMatchObject({
        status: 400,
        body: { code: 'TARGET_YEAR_NOT_IN_FUTURE' },
      });
    });

    it('stores the map and serves it to the public', async () => {
      // The smallest PNG: one transparent pixel.
      const mapImage =
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
      const mapped = { ...city, name: 'Mapped' };
      const created = await send('POST', '/cities', { ...mapped, mapImage });
      expect(created.status).toBe(201);
      expect(created.body).not.toHaveProperty('mapImage');
      const { mapVersion } = created.body as { mapVersion: string };

      const map = await app.inject(`/api/cities/mapped/map?v=${mapVersion}`);
      expect(map.statusCode).toBe(200);
      expect(map.headers['content-type']).toBe('image/png');
      expect(map.headers['cache-control']).toContain('immutable');
      expect(map.rawPayload.toString('base64')).toBe(mapImage);

      // Without an image, an update keeps the map.
      expect(await send('PUT', '/cities/mapped', mapped)).toMatchObject({
        body: { mapVersion },
      });
    });

    it('accepts only a PNG as the map, and saves nothing otherwise', async () => {
      const mapImage = Buffer.from('<svg onload="x"/>').toString('base64');

      expect(
        await send('POST', '/cities', { ...city, name: 'Bad Map', mapImage }),
      ).toMatchObject({ status: 400, body: { code: 'INVALID_MAP_IMAGE' } });
      expect((await send('GET', '/cities/bad-map')).status).toBe(404);
    });

    it('answers 404 for a city without a map', async () => {
      expect((await send('GET', '/cities/greenville/map')).status).toBe(404);
    });

    it.each<object>([
      { ...city, name: '   ' },
      { ...city, baselineEmissions: 0 },
      { ...city, baselineEmissions: 1.5 },
      { ...city, slug: 'chosen' },
    ])('rejects invalid data: %j', async (body) => {
      expect((await send('POST', '/cities', body)).status).toBe(400);
    });

    it('answers 404 for an unknown city', async () => {
      expect((await send('GET', '/cities/nowhere/progress')).status).toBe(404);
    });
  });

  describe('climate actions', () => {
    it('creates, updates and deletes an action, and the progress follows', async () => {
      const total = async () =>
        (
          (await send('GET', '/cities/greenville/progress')).body as {
            totalReduction: number;
          }
        ).totalReduction;
      expect(await total()).toBe(128_000);

      const created = await send('POST', '/cities/greenville/actions', draft);
      expect(created).toMatchObject({ status: 201, body: draft });
      expect(await total()).toBe(137_500);

      const { id } = created.body as { id: string };
      const url = `/cities/greenville/actions/${id}`;
      const edited = { ...draft, annualReduction: 10_000 };
      expect(await send('PUT', url, edited)).toMatchObject({
        status: 200,
        body: { id, ...edited },
      });
      expect(await total()).toBe(138_000);

      expect((await send('DELETE', url)).status).toBe(204);
      expect(await total()).toBe(128_000);
      expect((await send('DELETE', url)).status).toBe(404);
    });

    it('does not reach an action through another city', async () => {
      const { body } = await send('GET', '/cities/greenville/actions');
      const [{ id }] = body as { id: string }[];

      expect(
        (await send('DELETE', `/cities/exampleville/actions/${id}`)).status,
      ).toBe(404);
    });

    it('rejects a completed action that starts in the future', async () => {
      expect(
        await send('POST', '/cities/greenville/actions', {
          ...draft,
          status: 'completed',
        }),
      ).toMatchObject({
        status: 400,
        body: { code: 'COMPLETED_ACTION_IN_FUTURE' },
      });
    });

    it.each<object>([
      { ...draft, sector: 'land use' },
      { ...draft, annualReduction: null },
      { ...draft, status: undefined },
    ])('rejects invalid data: %j', async (body) => {
      expect(
        (await send('POST', '/cities/greenville/actions', body)).status,
      ).toBe(400);
    });
  });

  it('shows one seeded city off track and one on track', async () => {
    expect(await send('GET', '/cities/greenville/progress')).toMatchObject({
      body: { onTrack: false, gap: 372_000 },
    });
    expect(await send('GET', '/cities/exampleville/progress')).toMatchObject({
      body: { onTrack: true, gap: 0 },
    });
  });

  it('imports a draft without saving it', async () => {
    const count = async () =>
      ((await send('GET', '/cities/greenville/actions')).body as unknown[])
        .length;
    const before = await count();

    expect(
      await send('POST', '/action-drafts', { text: 'Convert the lights.' }),
    ).toMatchObject({ status: 200, body: draft });
    expect(await count()).toBe(before);
  });

  it('can be seeded again without duplicating anything', async () => {
    await seed(app.get(DataSource), ADMIN);

    const { body } = await send('GET', '/cities/greenville/actions');
    expect(body).toHaveLength(6);
  });
});
