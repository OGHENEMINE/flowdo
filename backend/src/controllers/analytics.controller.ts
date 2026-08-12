import { getAuthUser } from "@/helpers/request.helper.js";
import { fetchTasksCompletedService } from "@/services/analytics.service.js";
import { Request, Response } from "express";
import type {
  AnalyticsWorkspaceParams,
  TasksCompletedQuery,
} from "@/validators/analytics.validator.js";

export const fetchTasksCompletedController = async (
  req: Request<AnalyticsWorkspaceParams, unknown, unknown, TasksCompletedQuery>,
  res: Response,
) => {
  const { userId } = getAuthUser(req);
  const { workspaceId } = req.params;
  const { from, to } = req.query;

  const days = await fetchTasksCompletedService({
    userId,
    workspaceId,
    from,
    to,
  });

  res.status(200).json({
    status: "success",
    message: "Task completion analytics fetched successfully",
    data: days,
  });
};
