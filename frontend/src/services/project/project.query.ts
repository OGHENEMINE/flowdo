import {
  createProject,
  fetchProjectDetail,
  fetchProjects,
} from './project.api';
import { PROJECT_ENDPOINT } from './project.endpoint';
import type {
  CreateProjectPayload,
  CreateProjectResponse,
  FetchProjectsParams,
  FetchProjectsResponse,
  ProjectDetailResponse,
} from './project.type';
import type { ApiError } from '@/types/global.type';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';

export const useFetchProjects = (
  workspaceId: string,
  params?: FetchProjectsParams,
  options?: Omit<
    UseQueryOptions<FetchProjectsResponse, ApiError>,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: PROJECT_ENDPOINT.FETCH_PROJECTS.QUERY_KEY(workspaceId, params),
    queryFn: () => fetchProjects(workspaceId, params),
    enabled: Boolean(workspaceId),
    // Holds the previous page's rows on screen while the next page loads, so
    // paging doesn't flash the table's empty state between requests.
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useFetchProjectDetail = (
  workspaceId: string,
  projectId: string,
  options?: Omit<
    UseQueryOptions<ProjectDetailResponse, ApiError>,
    'queryKey' | 'queryFn'
  >
) => {
  return useQuery({
    queryKey: PROJECT_ENDPOINT.FETCH_PROJECT_DETAIL.QUERY_KEY(
      workspaceId,
      projectId
    ),
    queryFn: () => fetchProjectDetail(workspaceId, projectId),
    enabled: Boolean(workspaceId && projectId),
    // placeholderData: keepPreviousData,
    ...options,
  });
};

export const useCreateProject = (
  workspaceId: string,
  options?: Omit<
    UseMutationOptions<CreateProjectResponse, ApiError, CreateProjectPayload>,
    'mutationFn' | 'mutationKey'
  >
) => {
  return useMutation({
    mutationKey: PROJECT_ENDPOINT.CREATE_PROJECT.MUTATION_KEY(workspaceId),
    mutationFn: (payload: CreateProjectPayload) =>
      createProject(workspaceId, payload),
    ...options,
  });
};
