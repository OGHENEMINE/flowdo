import { getAuthUser } from "@/helpers/request.helper.js";
import {
    createWorkspaceService,
    deleteWorkspaceService,
    getWorkspaceService,
    updateWorkspaceService,
} from "@/services/workspace.service.js";
import { Request, Response } from "express";

export const getWorkspaceController = async (req: Request, res: Response) => {
  const { userId } = getAuthUser(req);
  const { workspaceId } = req.params;
  const workspace = await getWorkspaceService(userId, workspaceId as string);
  res.status(200).json({
    status: "success",
    message: "Workspace found",
    data: workspace,
  });
};

export const createWorkspaceController = async (
  req: Request,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { name, description } = req.body;
  const workspace = await createWorkspaceService(userId, name, description);
  res.status(201).json({
    status: "success",
    message: "Workspace created",
    data: workspace,
  });
};

export const updateWorkspaceController = async (
  req: Request,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { workspaceId } = req.params;
  const { name, description } = req.body;
  const workspace = await updateWorkspaceService(
    userId,
    workspaceId as string,
    name,
    description,
  );
  res.status(200).json({
    status: "success",
    message: "Workspace updated",
    data: workspace,
  });
};

export const deleteWorkspaceController = async (
  req: Request,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { workspaceId } = req.params;
  await deleteWorkspaceService(userId, workspaceId as string);
  res.status(200).json({
    status: "success",
    message: "Workspace deleted",
    // workspace,
  });
};
