import { TaskPriority, TaskStatus } from "@/generated/prisma/enums.js";
import z from "zod";

// The two ways the board is read. Both answer with the same paginated shape —
// what differs is how much of it a view asks for at a time, and that kanban
// pages one column at a time rather than one table page at a time.
export const TASK_VIEWS = ["list", "kanban"] as const;

export type TaskView = (typeof TASK_VIEWS)[number];

// A table page is a screenful; a kanban column is scrolled, so it pulls more per
// request to keep the next fetch off the critical path. Both stay under the max
// below, which is what actually bounds the query.
export const TASK_VIEW_LIMITS: Record<TaskView, number> = {
  list: 20,
  kanban: 50,
};

// Task.assigneeId is nullable, and an absent query param already means "do not
// filter", so asking for the unassigned ones needs a value of its own. A word
// rather than an empty string, which a client can send by accident.
export const UNASSIGNED_ASSIGNEE = "unassigned";

// A task's required parent is the workspace: Task.workspaceId is non-null while
// Task.projectId is not, so the workspace is what the route path carries.
export const taskWorkspaceParamsValidator = z.object({
  workspaceId: z.uuid({
    error: "Invalid workspace ID",
  }),
});

export type TaskWorkspaceParams = z.infer<typeof taskWorkspaceParamsValidator>;

export const fetchTasksQueryValidator = z
  .object({
    // Optional because Task.projectId is nullable — a task can belong to the
    // workspace alone, and one whose project is deleted lands back in that state
    // through onDelete: SetNull. Present narrows the list to that project;
    // absent means every task in the workspace, project-less ones included.
    // Optional is not unchecked: a value that is supplied still has to be a uuid.
    projectId: z
      .uuid({
        error: "Invalid project ID",
      })
      .optional(),
    // An id, not a name: two people can share a display name, and the client is
    // picking from a member list it already has ids for. Filtering only, never
    // sorting — the board's order stays creation date in both views, which keeps
    // the ordering key unique and single-column.
    //
    // Normalised to null rather than left as the sentinel, so the three states
    // are distinguishable downstream and none needs a special case: undefined is
    // no filter at all, null is "has no assignee", a uuid is that person. Prisma
    // reads a null here as IS NULL, which is exactly the query wanted.
    //
    // A refine rather than a union of uuid and literal: a failing union reports
    // its first member's issue, so a mistyped sentinel came back as "Invalid
    // UUID" and never mentioned the sentinel exists. One predicate, one message.
    assigneeId: z
      .string()
      .refine(
        (value) =>
          value === UNASSIGNED_ASSIGNEE || z.uuid().safeParse(value).success,
        { error: `Assignee must be a user ID or "${UNASSIGNED_ASSIGNEE}"` },
      )
      .optional()
      .transform((value) => (value === UNASSIGNED_ASSIGNEE ? null : value)),
    // Free-text filter over title and description, applied to both views. The
    // service matches it as a case-insensitive substring (pg_trgm), so a partial
    // word is enough. Trimmed so a box of only spaces is not a filter — that
    // leaves "", which the service reads as "no search" rather than ILIKE '%%'.
    search: z.string().trim().optional(),
    view: z.enum(TASK_VIEWS, { error: "Invalid view" }).default("list"),
    // Kanban groups by status, and a page taken across every status would fill
    // the columns unevenly — page one could be all to_do, leaving done empty
    // until the client had scrolled the whole board. So a column is read as its
    // own query: the board asks once per status, each with its own cursor.
    status: z.enum(TaskStatus, { error: "Invalid status" }).optional(),
    // List only. No default, so the service can tell "page one" from "did not
    // ask for a page at all" — which is what the view check below relies on.
    page: z.coerce
      .number({ error: "Page must be a number" })
      .int("Page must be a whole number")
      .min(1, "Page must be at least 1")
      .optional(),
    // Kanban only: the id of the last task already held, which the next fetch
    // reads backwards from. A uuid because that is what it is compared against —
    // an unparseable cursor is a client bug, not an empty column.
    cursor: z
      .uuid({
        error: "Invalid cursor",
      })
      .optional(),
    // No default here, unlike the project list: the fallback depends on the
    // view, so the service resolves it from TASK_VIEW_LIMITS. Still capped, so
    // that ?limit=999999 cannot be used to exhaust the database.
    limit: z.coerce
      .number({ error: "Limit must be a number" })
      .int("Limit must be a whole number")
      .min(1, "Limit must be at least 1")
      .max(100, "Limit must be at most 100")
      .optional(),
  })
  // The two views page by different mechanisms, so the wrong one is rejected
  // rather than ignored. Silently dropping ?page= on a kanban request would look
  // to the client like a board that will not scroll, with nothing to debug.
  .superRefine((query, ctx) => {
    if (query.view === "kanban" && query.page !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["page"],
        message: "The kanban view pages by cursor, not page",
      });
    }

    if (query.view === "list" && query.cursor !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["cursor"],
        message: "The list view pages by page, not cursor",
      });
    }
  });

// Post-validation shape: projectId is `string | undefined`, never a raw query
// string, so the service can branch on its presence alone.
export type FetchTasksQuery = z.infer<typeof fetchTasksQueryValidator>;

export const createTaskValidator = z.object({
  title: z
    .string({ error: "Task title is required" })
    .trim()
    .min(1, "Task title is required")
    .max(200, "Task title must be at most 200 characters"),
  description: z
    .string({ error: "Task description must be a string" })
    .trim()
    .max(2000, "Task description must be at most 2000 characters")
    .optional(),
  projectId: z
    .uuid({
      error: "Invalid project ID",
    })
    .optional(),
  assigneeId: z
    .uuid({
      error: "Invalid assignee ID",
    })
    .optional(),
  priority: z.enum(TaskPriority, { error: "Invalid priority" }).optional(),
  dueDate: z.iso
    .datetime({ offset: true, error: "Due date must be an ISO 8601 date-time" })
    .transform((value) => new Date(value))
    .optional(),
});

// status and timeSpent are absent by design, not oversight: a new task is always
// to_do at 0, both from the model's own defaults. Accepting either here would
// let a client open a task as done, or bank time never tracked. Both move by
// PATCH — status as a card is dragged, timeSpent from the time tracker.
export type CreateTaskBody = z.infer<typeof createTaskValidator>;

// Routes nested under /:taskId have to declare it alongside the workspace: the
// middleware replaces req.params with whatever this parses, and a zod object
// strips keys it does not declare.
export const taskParamsValidator = z.object({
  workspaceId: z.uuid({
    error: "Invalid workspace ID",
  }),
  taskId: z.uuid({
    error: "Invalid task ID",
  }),
});

export type TaskParams = z.infer<typeof taskParamsValidator>;

export const updateTaskValidator = z
  .object({
    title: z
      .string({ error: "Task title must be a string" })
      .trim()
      .min(1, "Task title is required")
      .max(200, "Task title must be at most 200 characters")
      .optional(),
    // .nullable() as well as .optional() throughout: absent means "leave this
    // alone", null means "clear it". Without the distinction a PATCH could
    // never unset a due date or unassign a task.
    description: z
      .string({ error: "Task description must be a string" })
      .trim()
      .max(2000, "Task description must be at most 2000 characters")
      .nullable()
      .optional(),
    status: z.enum(TaskStatus, { error: "Invalid status" }).optional(),
    priority: z
      .enum(TaskPriority, { error: "Invalid priority" })
      .nullable()
      .optional(),
    assigneeId: z
      .uuid({
        error: "Invalid assignee ID",
      })
      .nullable()
      .optional(),
    dueDate: z.iso
      .datetime({
        offset: true,
        error: "Due date must be an ISO 8601 date-time",
      })
      .transform((value) => new Date(value))
      .nullable()
      .optional(),
    position: z
      .number({ error: "Position must be a number" })
      .finite("Position must be a finite number")
      .optional(),
    // Whole seconds, from the time tracker. Never decreases past zero.
    timeSpent: z.coerce
      .number({ error: "Time spent must be a number" })
      .int("Time spent must be a whole number of seconds")
      .min(0, "Time spent cannot be negative")
      .optional(),
  })
  // An empty PATCH is a client bug — it reads as success while changing
  // nothing, which is worse than being told.
  .refine((body) => Object.keys(body).length > 0, {
    error: "Provide at least one field to update",
  });

export type UpdateTaskBody = z.infer<typeof updateTaskValidator>;
