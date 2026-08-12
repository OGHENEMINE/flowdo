import api from "@/lib/axios";
import { PROJECT_ENDPOINT } from "./project.endpoint";
import type {
  CreateProjectPayload,
  CreateProjectResponse,
  FetchProjectsParams,
  FetchProjectsResponse,
  ProjectDetailResponse,
} from "./project.type";

export const fetchProjects = async (
  workspaceId: string,
  params?: FetchProjectsParams,
): Promise<FetchProjectsResponse> => {
  const res = await api.get(
    PROJECT_ENDPOINT.FETCH_PROJECTS.ROUTE(workspaceId),
    { params },
  );
  // This is the one endpoint that can't reduce to `res.data.data`: the rows are
  // in `data` but the pagination block sits beside it in `meta`.
  return { projects: res.data.data, pagination: res.data.meta };
};

export const fetchProjectDetail = async (
  workspaceId: string,
  projectId: string,
): Promise<ProjectDetailResponse> => {
  const res = await api.get(
    PROJECT_ENDPOINT.FETCH_PROJECT_DETAIL.ROUTE(workspaceId, projectId),
  );
  return res.data.data;
};

export const createProject = async (
  workspaceId: string,
  payload: CreateProjectPayload,
): Promise<CreateProjectResponse> => {
  const res = await api.post(
    PROJECT_ENDPOINT.CREATE_PROJECT.ROUTE(workspaceId),
    payload,
  );
  return res.data.data;
};
