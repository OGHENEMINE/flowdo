import api from "@/lib/axios";
import { ANALYTICS_ENDPOINT } from "./analytics.endpoint";
import type {
  FetchTasksCompletedParams,
  FetchTasksCompletedResponse,
} from "./analytics.type";

export const fetchTasksCompleted = async (
  workspaceId: string,
  params: FetchTasksCompletedParams,
): Promise<FetchTasksCompletedResponse> => {
  const res = await api.get(
    ANALYTICS_ENDPOINT.FETCH_TASKS_COMPLETED.ROUTE(workspaceId),
    { params },
  );
  return res.data.data;
};
