import type { FetchTasksCompletedParams } from './analytics.type';

// Analytics hangs off a workspace the same way projects and tasks do, so the
// base url is a function of the workspace id rather than a plain const.
const ANALYTICS_BASE_URL = (workspaceId: string) =>
  `/workspaces/${workspaceId}/analytics`;

export const ANALYTICS_ENDPOINT = {
  FETCH_TASKS_COMPLETED: {
    ROUTE: (workspaceId: string) =>
      `${ANALYTICS_BASE_URL(workspaceId)}/tasks-completed`,
    // The range is part of the key: two different weeks are two different
    // results, and leaving it out would serve last week's bars for this week.
    QUERY_KEY: (workspaceId: string, params: FetchTasksCompletedParams) => [
      'fetch-tasks-completed',
      workspaceId,
      params,
    ],
  },
};
