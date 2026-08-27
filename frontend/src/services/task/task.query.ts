import { createTask, fetchTasks, updateTask } from './task.api';
import { TASK_ENDPOINT } from './task.endpoint';
import type {
  CreateTaskPayload,
  CreateTaskResponse,
  FetchTaskBoardResponse,
  FetchTaskListResponse,
  FetchTasksParams,
  TaskStatus,
  UpdateTaskPayload,
  UpdateTaskResponse,
} from './task.type';
import type { ApiError } from '@/types/global.type';
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  type InfiniteData,
  type QueryKey,
  type UseInfiniteQueryOptions,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';

export const useFetchTaskList = (
  workspaceId: string,
  params?: Omit<FetchTasksParams, 'view' | 'cursor'>,
  options?: Omit<
    UseQueryOptions<FetchTaskListResponse, ApiError>,
    'queryKey' | 'queryFn'
  >
) => {
  const query: FetchTasksParams = { ...params, view: 'list' };

  return useQuery({
    queryKey: TASK_ENDPOINT.FETCH_TASKS.QUERY_KEY(workspaceId, query),
    queryFn: () =>
      fetchTasks(workspaceId, query) as Promise<FetchTaskListResponse>,
    enabled: Boolean(workspaceId),
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useFetchTaskBoardColumn = (
  workspaceId: string,
  status: TaskStatus,
  params?: Omit<FetchTasksParams, 'view' | 'page' | 'status' | 'cursor'>,
  options?: Omit<
    UseInfiniteQueryOptions<
      FetchTaskBoardResponse,
      ApiError,
      InfiniteData<FetchTaskBoardResponse>,
      QueryKey,
      string | undefined
    >,
    'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam'
  >
) => {
  const query: FetchTasksParams = { ...params, view: 'kanban', status };

  return useInfiniteQuery({
    queryKey: TASK_ENDPOINT.FETCH_TASKS.QUERY_KEY(workspaceId, query),
    // Omitted rather than sent as undefined on the first page: the backend
    // rejects an unparseable cursor rather than ignoring it.
    queryFn: ({ pageParam }) =>
      fetchTasks(
        workspaceId,
        pageParam ? { ...query, cursor: pageParam } : query
      ) as Promise<FetchTaskBoardResponse>,
    initialPageParam: undefined as string | undefined,
    // null is the backend saying "last page". Returning undefined is what turns
    // hasNextPage off; returning null would be treated as a real page param.
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
    enabled: Boolean(workspaceId),
    ...options,
  });
};

export const useCreateTask = (
  workspaceId: string,
  options?: Omit<
    UseMutationOptions<CreateTaskResponse, ApiError, CreateTaskPayload>,
    'mutationFn' | 'mutationKey'
  >
) => {
  return useMutation({
    mutationKey: TASK_ENDPOINT.CREATE_TASK.MUTATION_KEY(workspaceId),
    mutationFn: (payload: CreateTaskPayload) =>
      createTask(workspaceId, payload),
    ...options,
  });
};

/**
 * The variables carry the task id alongside the patch, because one hook serves
 * every card on the board — keying the hook per task would mean a hook per card.
 */
export type UpdateTaskVariables = {
  taskId: string;
  payload: UpdateTaskPayload;
};

export const useUpdateTask = (
  workspaceId: string,
  options?: Omit<
    UseMutationOptions<UpdateTaskResponse, ApiError, UpdateTaskVariables>,
    'mutationFn' | 'mutationKey'
  >
) => {
  return useMutation({
    mutationKey: TASK_ENDPOINT.UPDATE_TASK.MUTATION_KEY(workspaceId),
    mutationFn: ({ taskId, payload }: UpdateTaskVariables) =>
      updateTask(workspaceId, taskId, payload),
    ...options,
  });
};
