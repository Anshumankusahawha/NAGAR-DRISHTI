import { z } from 'zod';
import { CATEGORIES } from '../utils/constants.js';

export const analyzeComplaintSchema = z.object({
  title: z.string().max(180).optional().default(''),
  description: z.string().max(3000).optional().default(''),
  categoryHint: z.string().optional().default(''),
  area: z.string().max(100).optional().default('Varanasi'),
});

export const detectDuplicatesSchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  title: z.string().max(180).optional().default(''),
  description: z.string().max(3000).optional().default(''),
  area: z.string().max(100).optional().default(''),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
});

export const chatSchema = z.object({
  message: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(1000, 'Message is too long'),
});
