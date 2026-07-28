import {
  createProjectController,
  fetchProjectsController,
} from "@/controllers/index.js";
import { AuthMiddleware, validateRequest } from "@/middleware/index.js";
import {
  createProjectValidator,
  fetchProjectsQueryValidator,
  projectWorkspaceParamsValidator,
} from "@/validators/index.js";
import { Router } from "express";

const projectRouter = Router({ mergeParams: true });
projectRouter.use(AuthMiddleware);

projectRouter.get(
  "/",
  validateRequest({
    params: projectWorkspaceParamsValidator,
    query: fetchProjectsQueryValidator,
  }),
  fetchProjectsController,
);

projectRouter.post(
  "/",
  validateRequest({
    params: projectWorkspaceParamsValidator,
    body: createProjectValidator,
  }),
  createProjectController,
);

//put request
//delete request

export default projectRouter;
