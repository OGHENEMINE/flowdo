import type { FetchProjectsParams } from './project.type';

// Projects are nested under a workspace, so the base url is a function of the
// workspace id rather than a plain const like the other features.
const PROJECT_BASE_URL = (workspaceId: string) =>
  `/workspaces/${workspaceId}/projects`;

export const PROJECT_ENDPOINT = {
  FETCH_PROJECTS: {
    ROUTE: (workspaceId: string) => PROJECT_BASE_URL(workspaceId),
    QUERY_KEY: (workspaceId: string, params?: FetchProjectsParams) =>
      params
        ? ['fetch-projects', workspaceId, params]
        : ['fetch-projects', workspaceId],
  },
  FETCH_PROJECT_DETAIL: {
    ROUTE: (workspaceId: string, projectId: string) =>
      `${PROJECT_BASE_URL(workspaceId)}/${projectId}`,
    QUERY_KEY: (workspaceId: string, projectId: string) => [
      'fetch-project-detail',
      workspaceId,
      projectId,
    ],
  },
  CREATE_PROJECT: {
    ROUTE: (workspaceId: string) => PROJECT_BASE_URL(workspaceId),
    MUTATION_KEY: (workspaceId: string) => ['create-project', workspaceId],
  },
};
