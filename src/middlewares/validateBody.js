const { sendError } = require("../utils/httpResponse");

/**
 * Creates Express middleware that validates req.body with a pure validator function.
 * @param {(body: unknown, req?: import("express").Request) => { isValid: boolean, data?: unknown, message?: string, errors?: string[] }} validator
 */
function validateBody(validator) {
  return function validateBodyMiddleware(req, res, next) {
    const result = validator(req.body, req);

    if (!result.isValid) {
      return sendError(res, {
        statusCode: 400,
        reason: result.message,
        errors: result.errors,
      });
    }

    req.body = result.data;
    return next();
  };
}

module.exports = validateBody;
