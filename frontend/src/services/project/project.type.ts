// Mirrors the ProjectStatus enum in the backend prisma schema.
export type ProjectStatus = "active" | "completed" | "archived";

// Mirrors PROJECT_SORT_FIELDS in the backend project validator. Anything else
// is rejected by the API, so keeping this closed catches typos at compile time.
export type ProjectSortField =
  | "name"
  | "status"
  | "dueDate"
  | "timeSpent"
  | "createdAt"
  // Like progress, an aggregate rather than a column — see the backend's
  // PROJECT_SORT_COLUMNS.
  | "totalTasks"
  // Sorted by the backend's aggregate, not by a column. Projects with no tasks
  // have no progress to speak of, so they sort last whichever way you order it.
  | "progress";

export type SortOrder = "asc" | "desc";

/**
 * The shape `projectDTO` returns on the backend, and what creating a project
 * responds with. `dueDate` and `createdAt` are Prisma `DateTime`s serialised to
 * ISO strings over the wire, and `members` is a count, not the member list.
 */
export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  dueDate: string | null;
  timeSpent: number;
  members: number;
  workspaceId: string;
  createdAt: string;
}

/**
 * A row from the project list, which `projectListDTO` widens with task counts
 * the create response has no reason to carry. Progress is deliberately not sent
 * — it is `completedTasks / totalTasks`, derived where it is rendered.
 */
export interface Project extends ProjectSummary {
  totalTasks: number;
  completedTasks: number;
}

/** The `meta` block returned alongside a paginated project list. */
export interface ProjectPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Query string for GET /workspaces/:workspaceId/projects. Every field is
 * optional — the backend validator defaults to page 1, limit 20, sorted by
 * createdAt desc, and caps limit at 100.
 */
export interface FetchProjectsParams {
  page?: number;
  limit?: number;
  sortBy?: ProjectSortField;
  sortOrder?: SortOrder;
  // Case-insensitive substring over name and description. Sent only when
  // non-empty — an empty box omits the param entirely.
  search?: string;
}

/**
 * Unlike the other endpoints, the project list splits its payload: rows in
 * `data`, pagination in a sibling `meta`. The api layer recombines both here so
 * callers get one object instead of reaching into the raw axios response.
 */
export interface FetchProjectsResponse {
  projects: Project[];
  pagination: ProjectPagination;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  // ISO 8601 *with offset* — the backend validator rejects any other format.
  dueDate?: string;
}

export type CreateProjectResponse = ProjectSummary;

export type ProjectDetailResponse = Project;
