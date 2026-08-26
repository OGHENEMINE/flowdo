import type { RouteObject } from "react-router";
import DashboardLayout from "../components/layouts/dashboard-layout";
import { DefaultLanding } from "@/pages/dashboard";
import Projects from "@/pages/projects";
import Settings from "@/pages/settings";
import ProjectDetail from "@/pages/project-detail";
import Tasks from "@/pages/tasks";

// interface protectedRouteObject extends Omit<RouteObject, "children"> {
//   permissions?: string[];
//   children?: protectedRouteObject[];
// }

export const dashboardRoutes: RouteObject[] = [
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      {
        index: true,
        element: <DefaultLanding />,
      },
      {
        path: "projects",
        element: <Projects />,
      },
      {
        path: "projects/:projectId",
        element: <ProjectDetail />,
      },
      {
        path: "tasks",
        element: <Tasks />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
    ],
  },
];
