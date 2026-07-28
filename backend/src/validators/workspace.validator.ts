import z from "zod";

export const getWorkspaceParamsValidator = z.object({
  workspaceId: z.uuid({
    error: "Invalid workspace ID",
  }),
});

export const createWorkspaceValidator = z.object({
  name: z
    .string({ error: "Workspace name is required" })
    .min(1, "Workspace name is required"),
  description: z
    .string({ error: "Workspace description must be a string" })
    .optional(),
});
