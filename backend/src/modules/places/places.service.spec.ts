import type { EnvService } from '../../core/config/env.service.js';
import { PlacesService } from './places.service.js';

const result = {
  osm_type: 'relation',
  osm_id: 193989,
  name: 'Greenville',
  display_name: 'Greenville, South Carolina, United States',
  boundingbox: ['34.76', '34.89', '-82.43', '-82.28'],
  geojson: {
    type: 'Polygon',
    coordinates: [
      [
        [-82.4, 34.8],
        [-82.3, 34.8],
        [-82.3, 34.9],
        [-82.4, 34.8],
      ],
    ],
  },
};

describe('PlacesService', () => {
  const fetchMock = vi.fn<typeof fetch>();
  let service: PlacesService;

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    fetchMock.mockImplementation(() =>
      Promise.resolve(Response.json([result])),
    );
    const settings: Record<string, string> = {
      NOMINATIM_URL: 'https://maps.example',
      OSM_USER_AGENT: 'tracker-test/1.0',
    };
    service = new PlacesService({
      get: (key: string) => settings[key],
    } as unknown as EnvService);
    vi.spyOn(service['logger'], 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('converts the results and identifies the application', async () => {
    await expect(service.search('Greenville', 'en')).resolves.toEqual([
      {
        id: 'relation/193989',
        name: 'Greenville',
        displayName: 'Greenville, South Carolina, United States',
        bounds: { south: 34.76, north: 34.89, west: -82.43, east: -82.28 },
        boundary: [result.geojson.coordinates],
      },
    ]);

    const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(url.origin).toBe('https://maps.example');
    expect(url.searchParams.get('q')).toBe('Greenville');
    expect(init.headers).toEqual({ 'User-Agent': 'tracker-test/1.0' });
  });

  it('returns no outline for a place that is only a point', async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json([
        { ...result, geojson: { type: 'Point', coordinates: [1, 2] } },
      ]),
    );

    const [place] = await service.search('Greenville', 'en');

    expect(place.boundary).toEqual([]);
  });

  it('asks only once for the same search', async () => {
    await service.search('Greenville', 'en');
    await service.search('GREENVILLE', 'en');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('waits a second between requests', async () => {
    await service.search('Oslo', 'en');
    const start = performance.now();
    await service.search('Lima', 'en');

    expect(performance.now() - start).toBeGreaterThan(900);
  });

  it('reports a failure and tries again the next time', async () => {
    fetchMock.mockResolvedValueOnce(new Response('busy', { status: 429 }));

    await expect(service.search('Oslo', 'en')).rejects.toMatchObject({
      status: 502,
      response: { code: 'PLACES_UNAVAILABLE' },
    });
    await expect(service.search('Oslo', 'en')).resolves.toHaveLength(1);
  });
});
