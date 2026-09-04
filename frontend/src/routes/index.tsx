import AppLayout from '../components/layouts/app-layout';
import { authRoutes } from './auth.route';
import { dashboardRoutes } from './dashboard.route';
import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';

const ErrorBoundary = lazy(() => import('../pages/error-boundary'));
const NotFound = lazy(() => import('../pages/not-found'));

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      ...authRoutes,
      ...dashboardRoutes,
      {
        path: '*',
        element: <NotFound />,
      },
      {
        path: 'authorized',
        element: <div>Unauthorized</div>,
      },
    ],
  },
]);
