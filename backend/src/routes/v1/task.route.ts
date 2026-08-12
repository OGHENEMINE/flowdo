import {
  createTaskController,
  fetchTaskController,
  updateTaskController,
} from "@/controllers/task.controller.js";
import { AuthMiddleware } from "@/middleware/auth.middleware.js";
import { validateRequest } from "@/middleware/validation.middleware.js";
import {
  createTaskValidator,
  fetchTasksQueryValidator,
  taskParamsValidator,
  taskWorkspaceParamsValidator,
  updateTaskValidator,
} from "@/validators/task.validator.js";
import { Router } from "express";

const taskRouter = Router({ mergeParams: true });
taskRouter.use(AuthMiddleware);

taskRouter.get(
  "/",
  validateRequest({
    params: taskWorkspaceParamsValidator,
    query: fetchTasksQueryValidator,
  }),
  fetchTaskController,
);

taskRouter.post(
  "/",
  validateRequest({
    params: taskWorkspaceParamsValidator,
    body: createTaskValidator,
  }),
  createTaskController,
);

taskRouter.patch(
  "/:taskId",
  validateRequest({
    params: taskParamsValidator,
    body: updateTaskValidator,
  }),
  updateTaskController,
);

export default taskRouter;
