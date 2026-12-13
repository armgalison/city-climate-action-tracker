import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { i18n } from '@/i18n';
import { routes } from './routes.config';

function renderAt(path: string) {
  render(
    <RouterProvider
      router={createMemoryRouter(routes, { initialEntries: [path] })}
    />,
  );
}

afterEach(() => i18n.changeLanguage('en'));

it('switches the interface language', async () => {
  renderAt('/');
  expect(
    screen.getByRole('heading', { name: 'City climate progress' }),
  ).toBeInTheDocument();

  await userEvent.selectOptions(screen.getByLabelText('Language'), 'pt-BR');

  expect(
    await screen.findByRole('heading', {
      name: 'Progresso climático das cidades',
    }),
  ).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('pt-BR');
});

it('shows the not-found page for an unknown address', () => {
  renderAt('/nope');
  expect(
    screen.getByRole('heading', { name: 'Page not found' }),
  ).toBeInTheDocument();
});
