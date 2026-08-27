import AppLayout from '../components/layouts/app-layout';
import ErrorBoundary from '../pages/error-boundary';
import NotFound from '../pages/not-found';
import { authRoutes } from './auth.route';
import { dashboardRoutes } from './dashboard.route';
import { createBrowserRouter } from 'react-router';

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
