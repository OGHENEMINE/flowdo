import z from 'zod';

export const SignUpSchema = z
  .object({
    firstname: z
      .string({ error: 'Firstname must be a string' })
      .min(1, 'Firstname is required')
      .max(255, 'Firstname can not exceed 255 characters'),
    lastname: z
      .string({ error: 'Lastname must be a string' })
      .min(1, 'Lastname is required')
      .max(255, 'Lastname can not exceed 255 characters'),
    email: z.email({ error: 'Email is invalid' }).min(1, 'Email is required'),
    password: z
      .string({ error: 'Password must be string' })
      .min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z
      .string({ error: 'Confirm password must be a string' })
      .min(1, 'Confirm password is required'),
  })
  .superRefine(({ password, confirmPassword }, ctx) => {
    if (password !== confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });

export type SignUpSchemaType = z.infer<typeof SignUpSchema>;
