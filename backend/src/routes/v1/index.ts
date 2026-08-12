import { Router } from "express";
import authRouter from "./auth.route.js";
import workspaceRouter from "./workspace.route.js";
import projectRouter from "./project.route.js";
import taskRouter from "./task.route.js";
import analyticsRouter from "./analytics.route.js";
const appRouter = Router();

// const healthRouter = router.get("/health", (_req, res) => {
//   res.status(200).json({ status: "ok" });
// });

const routes = [
  {
    path: "/auth",
    route: authRouter,
  },
  {
    path: "/workspaces",
    route: workspaceRouter,
  },
  {
    path: "/workspaces/:workspaceId/projects",
    route: projectRouter,
  },
  {
    path: "/workspaces/:workspaceId/tasks",
    route: taskRouter,
  },
  {
    path: "/workspaces/:workspaceId/analytics",
    route: analyticsRouter,
  }
];

routes.forEach((route) => {
  appRouter.use(route.path, route.route);
});

export default appRouter;
