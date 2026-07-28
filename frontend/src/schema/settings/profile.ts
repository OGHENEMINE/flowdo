import z from "zod";

export const ProfileSchema = z.object({
  firstname: z
    .string({ error: "Firstname must be a string" })
    .max(255, "Firstname can not exceed 255 characters"),
  lastname: z
    .string({ error: "Lastname must be a string" })
    .max(255, "Lastname can not exceed 255 characters"),
  // email: z.email({ error: "Email must be a valid email" }).optional(),
});

export type ProfileSchemaType = z.infer<typeof ProfileSchema>;
