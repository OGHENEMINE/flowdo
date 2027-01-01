import z from "zod";

export const registerSchema = z.object({
  firstname: z
    .string({ error: "Firstname is required" })
    .min(1, "Firstname is required")
    .max(250, "Firstname must be at most 250 characters"),
  lastname: z
    .string({ error: "Lastname is required" })
    .min(1, "Lastname is required")
    .max(250, "Lastname must be at most 250 characters"),
  email: z.email("Email address is invalid").min(1, "Email is required"),
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z.email("Email address is invalid").min(1, "Email is required"),
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters"),
  rememberMe: z.boolean().default(false),
});

export const verifyEmailSchema = z.object({
  token: z.string({ error: "Token is required" }).min(1, "Token is required"),
});

export const updateProfileSchema = z.object({
  firstname: z
    .string({ error: "Firstname is required" })
    .min(1, "Firstname is required")
    .max(250, "Firstname must be at most 250 characters"),
  lastname: z
    .string({ error: "Lastname is required" })
    .min(1, "Lastname is required")
    .max(250, "Lastname must be at most 250 characters"),
});
