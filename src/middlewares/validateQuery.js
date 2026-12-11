const { sendError } = require("../utils/httpResponse");

/**
 * Creates Express middleware that validates req.query without mutating Express 5's read-only req.query getter.
 * @param {(query: unknown) => { isValid: boolean, data?: unknown, message?: string, errors?: string[] }} validator
 */
function validateQuery(validator) {
  return function validateQueryMiddleware(req, res, next) {
    const result = validator(req.query);

    if (!result.isValid) {
      return sendError(res, {
        statusCode: 400,
        reason: result.message,
        errors: result.errors,
      });
    }

    req.validatedQuery = result.data;
    return next();
  };
}

module.exports = validateQuery;
