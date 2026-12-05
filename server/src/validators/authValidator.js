import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().email('Valid email address is required'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
  preferredLanguage: z.enum(['en', 'hi']).optional().default('en'),
  phone: z.string().max(20).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
  phone: z.string().max(20).optional(),
  area: z.string().max(100).optional(),
});
