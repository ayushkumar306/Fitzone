import ApiError from '../utils/ApiError.js';

/**
 * Validates req.body, req.query, or req.params against a Zod schema.
 */
export default function validateRequest(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(new ApiError(400, details[0]?.message || 'Validation failed.', details));
    }
    req[source] = result.data;
    return next();
  };
}
