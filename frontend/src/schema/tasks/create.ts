import z from 'zod';

// Mirrors the backend's TaskPriority enum. Kept as a const so the modal can build
// its options from the same source the schema validates against.
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;

export const createTaskSchema = z.object({
  // Limits match the backend validator, so an over-long title is caught in the
  // form instead of coming back as a 400 after a round trip.
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be at most 200 characters'),
  // Prisma Task.description is String? → optional.
  description: z
    .string()
    .max(2000, 'Description must be at most 2000 characters')
    .optional(),
  // Prisma Task.priority is TaskPriority? → optional.
  priority: z.enum(TASK_PRIORITIES).optional(),
  // Prisma Task.dueDate is DateTime?, so carry a real Date through the form and
  // let the api layer serialise it.
  dueDate: z.date().optional(),
});

export type CreateTaskSchemaType = z.infer<typeof createTaskSchema>;
