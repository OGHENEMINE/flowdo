import { Request, Response } from "express";
import { getAuthUser } from "@/helpers/request.helper.js";
import {
  createProjectService,
  fetchProjectsService,
} from "@/services/project.service.js";
import type { FetchProjectsQuery } from "@/validators/project.validator.js";

export const fetchProjectsController = async (req: Request, res: Response) => {
  const { userId } = getAuthUser(req);
  const { workspaceId } = req.params;
  // Already coerced and whitelisted by fetchProjectsQueryValidator.
  const { page, limit, sortBy, sortOrder } =
    req.query as unknown as FetchProjectsQuery;
  const { projects, pagination } = await fetchProjectsService({
    userId,
    workspaceId: workspaceId as string,
    page,
    limit,
    sortBy,
    sortOrder,
  });
  res.status(200).json({
    status: "success",
    message: "Projects fetched successfully",
    data: projects,
    meta: pagination,
  });
};

export const createProjectController = async (req: Request, res: Response) => {
  const { userId } = getAuthUser(req);
  const { name, description, dueDate } = req.body;
  const { workspaceId } = req.params;
  const project = await createProjectService({
    userId,
    workspaceId: workspaceId as string,
    name,
    description,
    dueDate,
  });
  res.status(201).json({
    status: "success",
    message: "Project created successfully",
    data: project, 
  });
};
