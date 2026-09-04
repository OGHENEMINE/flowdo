import DashboardLayout from '../components/layouts/dashboard-layout';
import { DefaultLanding } from '@/pages/dashboard';
import { lazy } from 'react';
import type { RouteObject } from 'react-router';

const ProjectDetail = lazy(() => import('@/pages/project-detail'));
const Projects = lazy(() => import('@/pages/projects'));
const Settings = lazy(() => import('@/pages/settings'));
const Tasks = lazy(() => import('@/pages/tasks'));

// interface protectedRouteObject extends Omit<RouteObject, "children"> {
//   permissions?: string[];
//   children?: protectedRouteObject[];
// }

export const dashboardRoutes: RouteObject[] = [
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      {
        index: true,
        element: <DefaultLanding />,
      },
      {
        path: 'projects',
        element: <Projects />,
      },
      {
        path: 'projects/:projectId',
        element: <ProjectDetail />,
      },
      {
        path: 'tasks',
        element: <Tasks />,
      },
      {
        path: 'settings',
        element: <Settings />,
      },
    ],
  },
];
