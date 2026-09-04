import type { FetchTasksParams } from './task.type';

const TASK_BASE_URL = (workspaceId: string) =>
  `/workspaces/${workspaceId}/tasks`;

export const TASK_ENDPOINT = {
  FETCH_TASKS: {
    ROUTE: (workspaceId: string) => TASK_BASE_URL(workspaceId),
    QUERY_KEY: (workspaceId: string, params?: FetchTasksParams) =>
      params
        ? ['fetch-tasks', workspaceId, params]
        : ['fetch-tasks', workspaceId],
  },
  CREATE_TASK: {
    ROUTE: (workspaceId: string) => TASK_BASE_URL(workspaceId),
    MUTATION_KEY: (workspaceId: string) => ['create-task', workspaceId],
  },
  UPDATE_TASK: {
    ROUTE: (workspaceId: string, taskId: string) =>
      `${TASK_BASE_URL(workspaceId)}/${taskId}`,
    MUTATION_KEY: (workspaceId: string) => ['update-task', workspaceId],
  },
};
