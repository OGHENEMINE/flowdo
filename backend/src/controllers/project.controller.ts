import { Request, Response } from "express";
import { getAuthUser } from "@/helpers/request.helper.js";
import {
  createProjectService,
  fetchProjectService,
  fetchProjectsService,
} from "@/services/project.service.js";
import type {
  FetchProjectParams,
  FetchProjectsQuery,
} from "@/validators/project.validator.js";

export const fetchProjectsController = async (
  req: Request<{ workspaceId: string }, unknown, unknown, FetchProjectsQuery>,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { workspaceId } = req.params;
  const { search, page, limit, sortBy, sortOrder } = req.query;
  const { projects, pagination } = await fetchProjectsService({
    userId,
    workspaceId,
    search,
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

export const fetchProjectDetailController = async (
  req: Request<FetchProjectParams>,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { projectId, workspaceId } = req.params;
  const project = await fetchProjectService({
    userId,
    projectId,
    workspaceId,
  });
  res.status(200).json({
    status: "success",
    message: "Project fetched successfully",
    data: project,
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
