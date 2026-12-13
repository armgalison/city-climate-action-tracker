import { apiClient, ApiError } from './apiClient';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => vi.stubGlobal('fetch', fetchMock));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

it('sends JSON and returns the parsed answer', async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ id: '1' }));

  await expect(apiClient.post('/cities', { name: 'A' })).resolves.toEqual({
    id: '1',
  });
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/cities',
    expect.objectContaining({ method: 'POST', body: '{"name":"A"}' }),
  );
});

it('rejects with the status when the answer is not JSON', async () => {
  fetchMock.mockResolvedValueOnce(new Response('Bad gateway', { status: 502 }));

  const error: unknown = await apiClient
    .get('/cities')
    .catch((e: unknown) => e);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status: 502, body: 'Bad gateway' });
});
