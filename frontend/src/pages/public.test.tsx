import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { greenville, progress, solar } from '@/test/fixtures';
import { renderApp } from '@/test/renderApp';

const api = {
  'GET /cities': { body: [greenville] },
  'GET /cities/greenville': { body: greenville },
  'GET /cities/greenville/actions': { body: [solar] },
  'GET /cities/greenville/progress': { body: progress },
};

it('lists the cities with their verdict', async () => {
  renderApp('/', api);

  const card = await screen.findByRole('link', { name: /Greenville/ });
  expect(card).toHaveAttribute('href', '/cities/greenville');
  expect(await screen.findByText('Off track')).toBeInTheDocument();
  expect(screen.getByAltText('Map of Greenville')).toHaveAttribute(
    'src',
    '/api/cities/greenville/map?v=abc123',
  );
});

it('shows a city that is off track, with its gap and actions', async () => {
  renderApp('/cities/greenville', api);

  expect(await screen.findByText('Off track')).toBeInTheDocument();
  expect(
    screen.getByText(/would still emit 372,000 t\/year in 2035/),
  ).toBeInTheDocument();
  expect(screen.getByText('25.6% of the baseline')).toBeInTheDocument();
  expect(
    await screen.findByRole('cell', { name: solar.title }),
  ).toBeInTheDocument();
});

it('shows a city that is on track', async () => {
  renderApp('/cities/greenville', {
    ...api,
    'GET /cities/greenville/progress': {
      body: { ...progress, gap: 0, onTrack: true },
    },
  });

  expect(await screen.findByText('On track')).toBeInTheDocument();
  expect(screen.queryByText('Off track')).not.toBeInTheDocument();
});

it('translates the page and its numbers', async () => {
  renderApp('/cities/greenville', api);
  await screen.findByText('Off track');

  await userEvent.selectOptions(screen.getByLabelText('Language'), 'pt-BR');

  expect(await screen.findByText('Fora do caminho')).toBeInTheDocument();
  expect(screen.getByText('500.000 t/ano')).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('pt-BR');
});

it('credits OpenStreetMap only when there is a map', async () => {
  renderApp('/cities/greenville', {
    ...api,
    'GET /cities/greenville': { body: { ...greenville, mapVersion: null } },
  });

  expect(await screen.findByText('No map')).toBeInTheDocument();
  expect(screen.queryByText('© OpenStreetMap')).not.toBeInTheDocument();
});

it('explains that a city does not exist', async () => {
  renderApp('/cities/nowhere', {
    'GET /cities/nowhere': { status: 404, body: {} },
    'GET /cities/nowhere/actions': { status: 404, body: {} },
  });

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'This does not exist or was removed.',
  );
});

it('shows the not-found page for an unknown address', async () => {
  renderApp('/nope');
  expect(
    await screen.findByRole('heading', { name: 'Page not found' }),
  ).toBeInTheDocument();
});
