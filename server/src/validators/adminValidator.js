import { z } from 'zod';
import { CATEGORIES } from '../utils/constants.js';

export const createDepartmentSchema = z.object({
  name: z.string().min(2).max(120),
  code: z.string().min(2).max(10).optional(),
  description: z.string().max(500).optional().default(''),
  categories: z.array(z.enum(CATEGORIES)).optional().default([]),
  contactEmail: z.string().email().optional().or(z.literal('')).default(''),
  slaHours: z.coerce.number().min(1).max(720).optional().default(48),
});

export const updateDepartmentSchema = createDepartmentSchema.partial().extend({
  isActive: z.boolean().optional(),
});
