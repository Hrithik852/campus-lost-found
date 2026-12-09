import { appError } from '../utils/appError.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(new appError('Validation failed', 400, details));
    }

    if (source === 'body') {
      req.body = result.data;
    } else {
      req.validatedQuery = result.data;
    }

    next();
  };
}