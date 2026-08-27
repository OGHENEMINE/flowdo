export type TaskStatus = 'to_do' | 'in_progress' | 'on_hold' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskView = 'list' | 'kanban';
export interface TaskAssignee {
  id: string;
  firstname: string;
  lastname: string;
}

/**
 * The project a task belongs to, joined into the task query rather than fetched
 * per row. Nested for the same reason the assignee is — the id rides along with
 * the name, so a cell can link to the project instead of matching on a string.
 * Null for a workspace-level task.
 */
export interface TaskProject {
  id: string;
  name: string;
}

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
  /**
   * The readable half of `projectId` above. Both are sent: a write echoes the
   * id, and this is what a table cell renders.
   */
  project: TaskProject | null;
}

export interface TaskListPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TaskBoardPagination {
  limit: number;
  total: number | null;
  nextCursor: string | null;
  hasNextPage: boolean;
}
export interface FetchTasksParams {
  projectId?: string;
  assigneeId?: string;
  view?: TaskView;
  status?: TaskStatus;
  search?: string;
  page?: number;
  cursor?: string;
  limit?: number;
}

export interface FetchTasksResponse {
  tasks: Task[];
  pagination: TaskListPagination | TaskBoardPagination;
}

export interface FetchTaskListResponse {
  tasks: Task[];
  pagination: TaskListPagination;
}

/** What `?view=kanban` answers with — one column's page and its next cursor. */
export interface FetchTaskBoardResponse {
  tasks: Task[];
  pagination: TaskBoardPagination;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  projectId?: string;
  assigneeId?: string;
  priority?: TaskPriority;
  dueDate?: string;
}

export type CreateTaskResponse = Task;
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
