import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderMapImage } from '@/features/cities/utils/renderMapImage';
import { greenville, oslo, solar } from '@/test/fixtures';
import { renderApp } from '@/test/renderApp';

// jsdom has no canvas. The end-to-end tests draw real images.
vi.mock(import('@/features/cities/utils/renderMapImage'), async (original) => ({
  ...(await original()),
  renderMapImage: vi.fn<() => Promise<string>>(),
}));

const session = { body: { email: 'admin@example.com' } };
const actionsRoute = '/cities/greenville/actions';
const api = {
  'GET /auth/me': session,
  'GET /cities': { body: [greenville] },
  'GET /cities/greenville': { body: greenville },
  [`GET ${actionsRoute}`]: { body: [solar] },
};
const led = {
  title: 'LED street lighting conversion',
  sector: 'energy',
  annualReduction: 9500,
  status: 'planned',
  startYear: 2027,
};

const button = (name: string) => screen.findByRole('button', { name });

describe('sign in', () => {
  const signIn = async () => {
    await userEvent.type(
      await screen.findByLabelText('Email'),
      'admin@example.com',
    );
    await userEvent.type(screen.getByLabelText('Password'), 'secret');
    await userEvent.click(await button('Sign in'));
  };

  it('returns to the page that asked for it', async () => {
    renderApp('/admin/cities/greenville', {
      ...api,
      'GET /auth/me': { status: 401, body: {} },
      'POST /auth/login': session,
    });

    await signIn();

    expect(
      await screen.findByRole('heading', { name: 'Greenville' }),
    ).toBeInTheDocument();
  });

  it('explains wrong credentials', async () => {
    renderApp('/login', {
      'GET /auth/me': { status: 401, body: {} },
      'POST /auth/login': {
        status: 401,
        body: { code: 'INVALID_CREDENTIALS' },
      },
    });

    await signIn();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Wrong email or password.',
    );
  });
});

describe('climate actions', () => {
  it('asks for every field before it saves', async () => {
    const { requests } = renderApp('/admin/cities/greenville', api);

    await userEvent.click(await button('Add an action'));
    await userEvent.click(await button('Save'));

    expect(await screen.findAllByText('Required')).toHaveLength(5);
    expect(requests.some(({ route }) => route.startsWith('POST'))).toBe(false);
  });

  it('rejects a completed action that starts in the future', async () => {
    renderApp('/admin/cities/greenville', api);

    await userEvent.click(await button(`Edit ${solar.title}`));
    const year = screen.getByLabelText('Start year');
    await userEvent.clear(year);
    await userEvent.type(year, '2099');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Completed');
    await userEvent.click(await button('Save'));

    expect(
      await screen.findByText('A completed action cannot start in the future'),
    ).toBeInTheDocument();
  });

  it('deletes only after confirmation', async () => {
    const route = `DELETE ${actionsRoute}/${solar.id}`;
    const { requests } = renderApp('/admin/cities/greenville', {
      ...api,
      [`GET ${actionsRoute}`]: [{ body: [solar] }, { body: [] }],
      [route]: { status: 204 },
    });
    const deleted = () => requests.some((request) => request.route === route);

    await userEvent.click(await button(`Delete ${solar.title}`));
    expect(deleted()).toBe(false);
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Delete',
      }),
    );

    expect(
      await screen.findByText('There are no climate actions yet.'),
    ).toBeInTheDocument();
    expect(deleted()).toBe(true);
  });
});

describe('import from text', () => {
  const extract = async () => {
    await userEvent.click(await button('Import from text'));
    await userEvent.type(
      screen.getByLabelText('Text that describes the action'),
      'Convert the lights.',
    );
    await userEvent.click(await button('Extract action'));
  };

  it('highlights what the text does not state and saves the reviewed draft', async () => {
    const { requests } = renderApp('/admin/cities/greenville', {
      ...api,
      'POST /action-drafts': { body: { ...led, annualReduction: null } },
      [`POST ${actionsRoute}`]: { status: 201, body: { id: 'new', ...led } },
    });
    await extract();

    const reduction = await screen.findByLabelText('CO₂ reduction (t/year)');
    expect(reduction).toHaveAccessibleDescription(
      'Not found in the text. Fill it in.',
    );
    expect(screen.getByLabelText('Title')).toHaveValue(led.title);
    const saved = () =>
      requests.find(({ route }) => route === `POST ${actionsRoute}`);
    expect(saved()).toBeUndefined();

    await userEvent.type(reduction, '9500');
    expect(reduction).not.toHaveAccessibleDescription();
    await userEvent.click(await button('Save'));

    await waitFor(() => expect(saved()?.body).toEqual(led));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('explains that no AI key is configured and keeps the text', async () => {
    renderApp('/admin/cities/greenville', {
      ...api,
      'POST /action-drafts': {
        status: 503,
        body: { code: 'IMPORT_UNAVAILABLE' },
      },
    });
    await extract();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /no AI key is configured/,
    );
    expect(screen.getByLabelText('Text that describes the action')).toHaveValue(
      'Convert the lights.',
    );
  });
});

describe('new city', () => {
  const city = { ...greenville, id: 'city-2', slug: 'oslo', name: 'Oslo' };
  const cityApi = {
    ...api,
    'GET /places?q=oslo&language=en': { body: [oslo] },
    'POST /cities': { status: 201, body: city },
    'GET /cities/oslo': { body: city },
    'GET /cities/oslo/actions': { body: [] },
  };
  const fillDetails = async () => {
    await userEvent.type(
      screen.getByLabelText('Baseline emissions (t CO₂/year)'),
      '500000',
    );
    await userEvent.type(screen.getByLabelText('Target year'), '2035');
  };

  it('takes the name and the map from the chosen place', async () => {
    vi.mocked(renderMapImage).mockResolvedValueOnce('cG5n');
    const { requests } = renderApp('/admin/cities', cityApi);

    await userEvent.click(
      await screen.findByRole('link', { name: 'Add a city' }),
    );
    await userEvent.type(await screen.findByLabelText('City to find'), 'oslo');
    // Nothing is searched while the person types.
    expect(requests.some(({ route }) => route.includes('/places'))).toBe(false);
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await screen.findByLabelText('Oslo, Norway'));
    expect(screen.getByLabelText('Name')).toHaveValue('Oslo');

    await fillDetails();
    await userEvent.click(await button('Save'));

    expect(
      await screen.findByRole('heading', { name: 'Oslo' }),
    ).toBeInTheDocument();
    expect(
      requests.find(({ route }) => route === 'POST /cities')?.body,
    ).toEqual({
      name: 'Oslo',
      baselineEmissions: 500_000,
      targetYear: 2035,
      mapImage: 'cG5n',
    });
  });

  it('can be saved without a map when the search is down', async () => {
    const { requests } = renderApp('/admin/new-city', {
      ...cityApi,
      'GET /places?q=oslo&language=en': {
        status: 502,
        body: { code: 'PLACES_UNAVAILABLE' },
      },
    });

    await userEvent.type(
      await screen.findByLabelText('City to find'),
      'oslo{Enter}',
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /map search is not available/,
    );
    await userEvent.type(screen.getByLabelText('Name'), 'Oslo');
    await fillDetails();
    await userEvent.click(await button('Save'));

    expect(
      await screen.findByRole('heading', { name: 'Oslo' }),
    ).toBeInTheDocument();
    expect(
      requests.find(({ route }) => route === 'POST /cities')?.body,
    ).not.toHaveProperty('mapImage');
  });
});
