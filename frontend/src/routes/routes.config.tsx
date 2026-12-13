import type { RouteObject } from 'react-router';
import { ROUTES } from '@/constants/routes.constants';
import { MainLayout } from '@/layout/MainLayout';
import { Home } from '@/pages/Home';
import { NotFound } from '@/pages/NotFound';

export const routes: RouteObject[] = [
  {
    element: <MainLayout />,
    children: [
      { path: ROUTES.home, element: <Home /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
