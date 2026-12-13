import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from '@/routes/routes.config';

type Reply = { status?: number; body?: unknown };

/** Answers by "METHOD /path". A list is used up in order and its last reply repeats. */
export type FakeApi = Record<string, Reply | Reply[]>;

/** Renders the whole app at an address, on top of a fake API. */
export function renderApp(path: string, api: FakeApi = {}) {
  const requests: { route: string; body: unknown }[] = [];

  vi.stubGlobal('fetch', (url: string, init: RequestInit = {}) => {
    const route = `${init.method} ${url.replace(/^\/api/, '')}`;
    requests.push({
      route,
      body:
        typeof init.body === 'string'
          ? (JSON.parse(init.body) as unknown)
          : undefined,
    });
    const replies = api[route];
    if (!replies) throw new Error(`Unexpected request: ${route}`);
    const reply = Array.isArray(replies)
      ? replies.length > 1
        ? replies.shift()!
        : replies[0]
      : replies;
    const status = reply.status ?? 200;
    return Promise.resolve(
      status === 204
        ? new Response(null, { status })
        : Response.json(reply.body, { status }),
    );
  });

  render(
    <QueryClientProvider
      client={
        new QueryClient({
          // Fresh for as long as in the app, but without its retries.
          defaultOptions: { queries: { staleTime: 30_000, retry: false } },
        })
      }
    >
      <RouterProvider
        router={createMemoryRouter(routes, { initialEntries: [path] })}
      />
    </QueryClientProvider>,
  );
  return { requests };
}
