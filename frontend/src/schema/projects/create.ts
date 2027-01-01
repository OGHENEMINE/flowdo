import z from 'zod';

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  // Prisma Project.description is String? → optional.
  description: z.string().optional(),
  // Prisma Project.dueDate is DateTime?, so carry a real Date through the form
  // and let the API layer serialise it. Nullable in the DB, but the UI marks it
  // required, so it's required here.
  dueDate: z.date().optional(),
});

export type CreateProjectSchemaType = z.infer<typeof createProjectSchema>;
