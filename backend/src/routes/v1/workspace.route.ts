import {
  createWorkspaceController,
  deleteWorkspaceController,
  getWorkspaceController,
  updateWorkspaceController,
} from "@/controllers/index.js";
import { AuthMiddleware, validateRequest } from "@/middleware/index.js";
import {
  createWorkspaceValidator,
  getWorkspaceParamsValidator,
} from "@/validators/index.js";
import { Router } from "express";

const workspaceRouter = Router();
workspaceRouter.use(AuthMiddleware);

workspaceRouter.get(
  "/:workspaceId",
  validateRequest({ params: getWorkspaceParamsValidator }),
  getWorkspaceController,
);

workspaceRouter.post(
  "/",
  validateRequest({ body: createWorkspaceValidator }),
  createWorkspaceController,
);

workspaceRouter.put(
  "/:workspaceId",
  validateRequest({
    params: getWorkspaceParamsValidator,
    body: createWorkspaceValidator,
  }),
  updateWorkspaceController,
);

workspaceRouter.delete(
  "/:workspaceId",
  validateRequest({ params: getWorkspaceParamsValidator }),
  deleteWorkspaceController,
);

export default workspaceRouter;
