/** Mirrors the TaskStatus enum in the backend prisma schema. */
export type TaskStatus = "to_do" | "in_progress" | "on_hold" | "done";

/** Mirrors the TaskPriority enum in the backend prisma schema. */
export type TaskPriority = "low" | "medium" | "high" | "urgent";

/** Mirrors TASK_VIEWS in the backend task validator. */
export type TaskView = "list" | "kanban";

/**
 * Nested rather than flattened to a display name, because the backend sends the
 * id alongside it — two people can share a name, so anything keyed off the
 * assignee has to key off the id.
 */
export interface TaskAssignee {
  id: string;
  firstname: string;
  lastname: string;
}

/**
 * The shape `taskDTO` returns on the backend. `dueDate` and `createdAt` are
 * Prisma `DateTime`s serialised to ISO strings over the wire. `projectId` stays
 * null for a workspace-level task rather than being omitted.
 */
export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority | null;
  dueDate: string | null;
  timeSpent: number;
  /**
   * Sort key within a kanban column, descending. A float so a card dropped
   * between two others takes the midpoint of their positions — the board needs
   * the neighbours' values to compute it, which is why it is sent.
   */
  position: number;
  projectId: string | null;
  workspaceId: string;
  createdAt: string;
  /**
   * Maintained by Prisma on every write, so it moves when a card is dragged, a
   * status is picked in the task modal, or the description is edited.
   */
  updatedAt: string;
  assignee: TaskAssignee | null;
}

/** The `meta` block for `?view=list` — a numbered table pager. */
export interface TaskListPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * The `meta` block for `?view=kanban`, which pages by cursor rather than offset
 * so dragging a card between columns can't make a scrolling column skip or
 * repeat rows. `total` is the column count on the first request and null on
 * every scroll fetch after it — the client keeps the number it already holds.
 */
export interface TaskBoardPagination {
  limit: number;
  total: number | null;
  nextCursor: string | null;
  hasNextPage: boolean;
}

/**
 * Query string for GET /workspaces/:workspaceId/tasks. `page` belongs to the
 * list view and `cursor` to kanban — the backend rejects the pairing that does
 * not match `view` rather than ignoring it.
 */
export interface FetchTasksParams {
  projectId?: string;
  // A user id, or the literal "unassigned" to ask for tasks with no assignee.
  assigneeId?: string;
  view?: TaskView;
  status?: TaskStatus;
  // Case-insensitive substring over title and description; applies to both
  // views. Sent only when non-empty — an empty box omits the param entirely.
  search?: string;
  page?: number;
  cursor?: string;
  limit?: number;
}

export interface FetchTasksResponse {
  tasks: Task[];
  pagination: TaskListPagination | TaskBoardPagination;
}

/** What `?view=list` answers with — a table page and its total. */
export interface FetchTaskListResponse {
  tasks: Task[];
  pagination: TaskListPagination;
}

/** What `?view=kanban` answers with — one column's page and its next cursor. */
export interface FetchTaskBoardResponse {
  tasks: Task[];
  pagination: TaskBoardPagination;
}

/**
 * `status` and `timeSpent` are deliberately absent: a new task is always to_do
 * at 0, from the model's own defaults. Both move by PATCH afterwards — status as
 * a card is dragged, timeSpent from the time tracker.
 */
export interface CreateTaskPayload {
  title: string;
  description?: string;
  // Omitted for a workspace-level task, which the schema allows.
  projectId?: string;
  assigneeId?: string;
  priority?: TaskPriority;
  // ISO 8601 *with offset* — the backend validator rejects any other format.
  dueDate?: string;
}

export type CreateTaskResponse = Task;

/**
 * Every field is optional and the request carries only what changed. Absent
 * means "leave alone"; an explicit `null` means "clear it" — the backend
 * preserves that difference, so sending `undefined` is not the same as `null`.
 *
 * `status` and `position` together are what a drag sends: the column it landed
 * in and where within it.
 */
export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority | null;
  assigneeId?: string | null;
  dueDate?: string | null;
  position?: number;
  timeSpent?: number;
}

export type UpdateTaskResponse = Task;
