/**
 * Creates Express middleware that validates req.body with a pure validator function.
 * @param {(body: unknown) => { isValid: boolean, data?: unknown, message?: string, errors?: string[] }} validator
 */
function validateBody(validator) {
  return function validateBodyMiddleware(req, res, next) {
    const result = validator(req.body);

    if (!result.isValid) {
      const responseBody = {
        success: false,
        message: result.message,
      };

      if (result.errors) {
        responseBody.errors = result.errors;
      }

      return res.status(400).json(responseBody);
    }

    req.body = result.data;
    return next();
  };
}

module.exports = validateBody;
