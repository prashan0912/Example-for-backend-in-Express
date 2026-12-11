const { sendError } = require("../utils/httpResponse");

/**
 * Creates Express middleware that validates and normalizes a route parameter against a regex.
 * @param {string} paramName
 * @param {RegExp} regex
 * @param {string} message
 */
function validateParam(paramName, regex, message) {
  return function validateParamMiddleware(req, res, next) {
    const rawValue = req.params[paramName];
    const normalized = typeof rawValue === "string" ? rawValue.trim().toUpperCase() : "";

    if (!regex.test(normalized)) {
      return sendError(res, {
        statusCode: 400,
        reason: message,
      });
    }

    req.params[paramName] = normalized;
    return next();
  };
}

module.exports = validateParam;
