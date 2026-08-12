import api from "@/lib/axios";
import { TASK_ENDPOINT } from "./task.endpoint";
import type {
  CreateTaskPayload,
  CreateTaskResponse,
  FetchTasksParams,
  FetchTasksResponse,
  UpdateTaskPayload,
  UpdateTaskResponse,
} from "./task.type";

export const fetchTasks = async (
  workspaceId: string,
  params?: FetchTasksParams,
): Promise<FetchTasksResponse> => {
  const res = await api.get(TASK_ENDPOINT.FETCH_TASKS.ROUTE(workspaceId), {
    params,
  });
  // Same split as the project list: rows in `data`, the pagination block beside
  // it in `meta`. Which meta shape arrives depends on `view`.
  return { tasks: res.data.data, pagination: res.data.meta };
};

export const createTask = async (
  workspaceId: string,
  payload: CreateTaskPayload,
): Promise<CreateTaskResponse> => {
  const res = await api.post(
    TASK_ENDPOINT.CREATE_TASK.ROUTE(workspaceId),
    payload,
  );
  return res.data.data;
};

export const updateTask = async (
  workspaceId: string,
  taskId: string,
  payload: UpdateTaskPayload,
): Promise<UpdateTaskResponse> => {
  const res = await api.patch(
    TASK_ENDPOINT.UPDATE_TASK.ROUTE(workspaceId, taskId),
    payload,
  );
  return res.data.data;
};
