import { TaskPriority, TaskStatus } from "@/generated/prisma/enums.js";
import z from "zod";

export const TASK_VIEWS = ["list", "kanban"] as const;

export type TaskView = (typeof TASK_VIEWS)[number];

export const TASK_VIEW_LIMITS: Record<TaskView, number> = {
  list: 20,
  kanban: 50,
};

export const UNASSIGNED_ASSIGNEE = "unassigned";

export const taskWorkspaceParamsValidator = z.object({
  workspaceId: z.uuid({
    error: "Invalid workspace ID",
  }),
});

export type TaskWorkspaceParams = z.infer<typeof taskWorkspaceParamsValidator>;

export const fetchTasksQueryValidator = z
  .object({
    projectId: z
      .uuid({
        error: "Invalid project ID",
      })
      .optional(),
    assigneeId: z
      .string()
      .refine(
        (value) =>
          value === UNASSIGNED_ASSIGNEE || z.uuid().safeParse(value).success,
        { error: `Assignee must be a user ID or "${UNASSIGNED_ASSIGNEE}"` },
      )
      .optional()
      .transform((value) => (value === UNASSIGNED_ASSIGNEE ? null : value)),
    search: z.string().trim().optional(),
    view: z.enum(TASK_VIEWS, { error: "Invalid view" }).default("list"),
    status: z.enum(TaskStatus, { error: "Invalid status" }).optional(),
    page: z.coerce
      .number({ error: "Page must be a number" })
      .int("Page must be a whole number")
      .min(1, "Page must be at least 1")
      .optional(),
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

export type CreateTaskBody = z.infer<typeof createTaskValidator>;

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
    timeSpent: z.coerce
      .number({ error: "Time spent must be a number" })
      .int("Time spent must be a whole number of seconds")
      .min(0, "Time spent cannot be negative")
      .optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    error: "Provide at least one field to update",
  });

export type UpdateTaskBody = z.infer<typeof updateTaskValidator>;
