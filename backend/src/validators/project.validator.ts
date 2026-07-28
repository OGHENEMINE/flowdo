import z from "zod";

export const projectWorkspaceParamsValidator = z.object({
  workspaceId: z.uuid({
    error: "Invalid workspace ID",
  }),
});

// Only these columns may be sorted on. An open sortBy would let a client order
export const PROJECT_SORT_FIELDS = [
  "name",
  "status",
  "dueDate",
  "timeSpent",
  "createdAt",
] as const;

// The service switches exhaustively on this, so adding a field above without
// handling it there is a compile error rather than a silent unsorted response.
export type ProjectSortField = (typeof PROJECT_SORT_FIELDS)[number];

export const fetchProjectsQueryValidator = z.object({
  page: z.coerce
    .number({ error: "Page must be a number" })
    .int("Page must be a whole number")
    .min(1, "Page must be at least 1")
    .default(1),
  // Capped so ?limit=999999 cannot be used to exhaust the database.
  limit: z.coerce
    .number({ error: "Limit must be a number" })
    .int("Limit must be a whole number")
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must be at most 100")
    .default(20),
  sortBy: z
    .enum(PROJECT_SORT_FIELDS, { error: "Invalid sort field" })
    .default("createdAt"),
  sortOrder: z
    .enum(["asc", "desc"], { error: "Sort order must be asc or desc" })
    .default("desc"),
});

// Post-validation shape: page/limit are already numbers here, not query strings.
export type FetchProjectsQuery = z.infer<typeof fetchProjectsQueryValidator>;

export const createProjectValidator = z.object({
  name: z
    .string({ error: "Project name is required" })
    .trim()
    .min(1, "Project name is required")
    .max(100, "Project name must be at most 100 characters"),
  description: z
    .string({ error: "Project description must be a string" })
    .trim()
    .max(1000, "Project description must be at most 1000 characters")
    .optional(),
  // Strict ISO 8601 only. z.coerce.date() would accept "12/25/2026", which is
  // day/month ambiguous across locales.
  dueDate: z.iso
    .datetime({ offset: true, error: "Due date must be an ISO 8601 date-time" })
    .transform((value) => new Date(value))
    .optional(),
});
