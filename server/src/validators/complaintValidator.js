import { z } from 'zod';
import { CATEGORIES, SEVERITIES, COMPLAINT_STATUSES } from '../utils/constants.js';

export const createComplaintSchema = z.object({
  title: z.string().min(4, 'Title must be at least 4 characters').max(180),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(3000),
  category: z.enum(CATEGORIES),
  severity: z.enum(SEVERITIES).optional().default('medium'),
  address: z.string().max(300).optional().default(''),
  landmark: z.string().max(200).optional().default(''),
  area: z.string().max(100).optional().default('Varanasi'),
  latitude: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(-90).max(90).nullable().optional()
  ),
  longitude: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(-180).max(180).nullable().optional()
  ),
  contactPreference: z
    .enum(['in_app', 'email', 'phone'])
    .optional()
    .default('in_app'),
  consentGiven: z.preprocess(
    (v) => v === true || v === 'true',
    z.literal(true, {
      errorMap: () => ({
        message: 'Consent checkbox must be accepted before submitting.',
      }),
    })
  ),
  duplicateOf: z.string().nullable().optional(),
  aiAnalysis: z.any().optional(),
});

export const updateComplaintSchema = z.object({
  title: z.string().min(4).max(180).optional(),
  description: z.string().min(10).max(3000).optional(),
  additionalInfo: z.string().min(2).max(1000).optional(),
  severity: z.enum(SEVERITIES).optional(),
  category: z.enum(CATEGORIES).optional(),
});

export const feedbackSchema = z.object({
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().max(1000).optional().default(''),
  confirmedResolved: z.boolean().optional().default(true),
});

export const reopenSchema = z.object({
  reason: z
    .string()
    .min(5, 'Please explain why the issue remains unresolved')
    .max(1000),
});

export const assignSchema = z.object({
  officerId: z.string().min(1).nullable().optional(),
  departmentId: z.string().min(1).optional(),
  severity: z.enum(SEVERITIES).optional(),
  note: z.string().max(500).optional(),
});

export const statusUpdateSchema = z.object({
  status: z.enum(COMPLAINT_STATUSES),
  note: z.string().max(1000).optional().default(''),
  internalNote: z.string().max(1000).optional().default(''),
  severity: z.enum(SEVERITIES).optional(),
});
