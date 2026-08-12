import { getAuthUser } from "@/helpers/request.helper.js";
import {
  createTaskService,
  fetchTasksService,
  updateTaskService,
} from "@/services/task.service.js";
import { Request, Response } from "express";
import type {
  CreateTaskBody,
  FetchTasksQuery,
  TaskParams,
  TaskWorkspaceParams,
  UpdateTaskBody,
} from "@/validators/task.validator.js";

export const fetchTaskController = async (
  req: Request<TaskWorkspaceParams, unknown, unknown, FetchTasksQuery>,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { workspaceId } = req.params;
  const { projectId, assigneeId, view, status, search, page, cursor, limit } =
    req.query;
  const { tasks, pagination } = await fetchTasksService({
    userId,
    workspaceId,
    projectId,
    assigneeId,
    view,
    status,
    search,
    page,
    cursor,
    limit,
  });

  res.status(200).json({
    status: "success",
    message: "Tasks fetched successfully",
    data: tasks,
    meta: pagination,
  });
};

export const updateTaskController = async (
  req: Request<TaskParams, unknown, UpdateTaskBody>,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { workspaceId, taskId } = req.params;
  const task = await updateTaskService({
    userId,
    workspaceId,
    taskId,
    data: req.body,
  });
  
  res.status(200).json({
    status: "success",
    message: "Task updated successfully",
    data: task,
  });
};

export const createTaskController = async (
  req: Request<TaskWorkspaceParams, unknown, CreateTaskBody>,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { workspaceId } = req.params;
  const { title, description, projectId, assigneeId, priority, dueDate } =
    req.body;
  const task = await createTaskService({
    userId,
    workspaceId,
    title,
    description,
    projectId,
    assigneeId,
    priority,
    dueDate,
  });

  res.status(201).json({
    status: "success",
    message: "Task created successfully",
    data: task,
  });
};