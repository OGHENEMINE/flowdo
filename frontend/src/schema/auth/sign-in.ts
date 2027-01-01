import { z } from 'zod';

export const SignInSchema = z.object({
  email: z
    .email({
      error: 'Email is invalid',
    })
    .min(1, 'Email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  rememberMe: z.boolean(),
});

export type SignInSchemaType = z.infer<typeof SignInSchema>;
