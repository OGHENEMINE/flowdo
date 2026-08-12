import { fetchTasksCompletedController } from "@/controllers/analytics.controller.js";
import { AuthMiddleware } from "@/middleware/auth.middleware.js";
import { validateRequest } from "@/middleware/validation.middleware.js";
import {
  analyticsWorkspaceParamsValidator,
  tasksCompletedQueryValidator,
} from "@/validators/analytics.validator.js";
import { Router } from "express";

const analyticsRouter = Router({ mergeParams: true });
analyticsRouter.use(AuthMiddleware);

analyticsRouter.get(
  "/tasks-completed",
  validateRequest({
    params: analyticsWorkspaceParamsValidator,
    query: tasksCompletedQueryValidator,
  }),
  fetchTasksCompletedController,
);

export default analyticsRouter;
