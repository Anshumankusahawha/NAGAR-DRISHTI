import { AppError } from '../utils/AppError.js';
import { sanitizeObject } from '../utils/sanitize.js';

export function validateBody(schema) {
  return (req, res, next) => {
    const cleaned = sanitizeObject(req.body || {});
    const parsed = schema.safeParse(cleaned);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(
        new AppError(
          details[0]?.message || 'Invalid request payload.',
          400,
          'VALIDATION_ERROR',
          details
        )
      );
    }
    req.validatedBody = parsed.data;
    next();
  };
}
