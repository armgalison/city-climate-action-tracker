import type { RouteObject } from 'react-router';
import { ROUTES } from '@/constants/routes.constants';
import { MainLayout } from '@/layout/MainLayout';
import { Home } from '@/pages/Home';
import { NotFound } from '@/pages/NotFound';

// Every page but the first is loaded on demand.
export const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    hydrateFallbackElement: <></>,
    children: [
      { path: ROUTES.home, element: <Home /> },
      {
        path: ROUTES.city,
        lazy: async () => ({ Component: (await import('@/pages/City')).City }),
      },
      {
        path: ROUTES.login,
        lazy: async () => ({
          Component: (await import('@/pages/Login')).Login,
        }),
      },
      {
        lazy: async () => ({
          Component: (await import('@/layout/AdminLayout')).AdminLayout,
        }),
        children: [
          {
            path: ROUTES.adminCities,
            lazy: async () => ({
              Component: (await import('@/pages/AdminCities')).AdminCities,
            }),
          },
          {
            path: ROUTES.adminNewCity,
            lazy: async () => ({
              Component: (await import('@/pages/AdminNewCity')).AdminNewCity,
            }),
          },
          {
            path: ROUTES.adminEditCity,
            lazy: async () => ({
              Component: (await import('@/pages/AdminEditCity')).AdminEditCity,
            }),
          },
          {
            path: ROUTES.adminCity,
            lazy: async () => ({
              Component: (await import('@/pages/AdminCity')).AdminCity,
            }),
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
];
