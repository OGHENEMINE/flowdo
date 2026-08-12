import type { TaskPriority, TaskStatus } from "@/services/task/task.type";
import z from "zod";
// One list, shared with the create form, so the two dialogs cannot offer
// different priorities.
import { TASK_PRIORITIES } from "./create";

/**
 * The statuses a task can be moved between, mirroring the backend's TaskStatus
 * enum. `satisfies` rather than a bare const so adding one the API does not know
 * about is a compile error here rather than a 400 at runtime.
 */
export const TASK_STATUSES = [
  "to_do",
  "in_progress",
  "on_hold",
  "done",
] as const satisfies readonly TaskStatus[];

/**
 * The fields the task detail modal edits, with every rule taken from the
 * backend's `updateTaskValidator` — same limits, same trimming — so an invalid
 * value is caught in the form instead of coming back as a 400 after a round
 * trip. The other fields PATCH accepts (dueDate, assigneeId, position,
 * timeSpent) are deliberately absent: this modal renders them read-only, and
 * position and timeSpent are not user-editable anywhere.
 *
 * Every field is required *here* while all of them are optional on the wire.
 * That is not a mismatch — the form is seeded from the task, so it always holds
 * a value for each; it is the payload that is a diff, and building that diff is
 * what turns these into the partial PATCH the backend expects.
 *
 * `.trim()` matches the backend and is what makes a whitespace-only title fail
 * `min(1)`. zodResolver hands the *parsed* values to the submit handler, so what
 * gets diffed and sent is already trimmed.
 */
export const updateTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  // A string, never null, because that is what a textarea can hold. The
  // backend's `null` — which means "clear it", as distinct from an absent key
  // meaning "leave alone" — is produced when the diff is built, not here.
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters"),
  status: z.enum(TASK_STATUSES, { error: "Invalid status" }),
  /**
   * Nullable, unlike status: Prisma's `priority` is optional, so "none" is a
   * real value a task can hold and one the menu can return to. The backend
   * reads that null as "clear it".
   */
  priority: z
    .enum(TASK_PRIORITIES satisfies readonly TaskPriority[], {
      error: "Invalid priority",
    })
    .nullable(),
});

export type UpdateTaskSchemaType = z.infer<typeof updateTaskSchema>;
