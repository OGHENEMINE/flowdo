import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { ANALYTICS_ENDPOINT } from "./analytics.endpoint";
import { fetchTasksCompleted } from "./analytics.api";
import type {
  FetchTasksCompletedParams,
  FetchTasksCompletedResponse,
} from "./analytics.type";
import type { ApiError } from "@/types/global.type";

export const useFetchTasksCompleted = (
  workspaceId: string,
  params: FetchTasksCompletedParams,
  options?: Omit<
    UseQueryOptions<FetchTasksCompletedResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) => {
  return useQuery({
    queryKey: ANALYTICS_ENDPOINT.FETCH_TASKS_COMPLETED.QUERY_KEY(
      workspaceId,
      params,
    ),
    queryFn: () => fetchTasksCompleted(workspaceId, params),
    enabled: Boolean(workspaceId && params.from && params.to),
    ...options,
  });
};
