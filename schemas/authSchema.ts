import { z } from 'zod';

const emailSchema = z.string().trim().email('Enter a valid email address.');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your name.').max(100, 'Name must be 100 characters or fewer.'),
  email: emailSchema,
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});
