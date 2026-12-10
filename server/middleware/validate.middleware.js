import ApiError from '../utils/ApiError.js';

/**
 * Factory function that creates a validation middleware for a given Zod schema.
 *
 * @param {import('zod').ZodTypeAny} schema - Zod validation schema
 * @returns {import('express').RequestHandler}
 *
 * Usage in routes:
 *   import validate from '../middleware/validate.middleware.js';
 *   import { createInterviewSchema } from '../utils/validators.js';
 *   router.post('/', validate(createInterviewSchema), controller.create);
 */
const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const issues = result.error?.issues || result.error?.errors || [];
      const messages = issues.map((issue) => issue.message).join('. ');
      return next(ApiError.badRequest(messages || 'Validation failed', 'VALIDATION_ERROR'));
    }

    // Replace req.body with validated + sanitized data (unknown keys stripped by Zod)
    req.body = result.data;
    next();
  };
};

export default validate;
