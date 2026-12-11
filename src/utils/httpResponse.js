/**
 * Sends a standardized JSON success response.
 * @param {import("express").Response} res
 * @param {number} statusCode
 * @param {unknown} data
 * @param {string} [message]
 */
function sendSuccess(res, statusCode, data, message) {
  const body = {
    success: true,
    ...(message ? { message } : {}),
    data,
  };

  return res.status(statusCode).json(body);
}

/**
 * Sends a standardized JSON error response.
 * @param {import("express").Response} res
 * @param {unknown} error
 */
function sendError(res, error) {
  const statusCode = (error && error.statusCode) || 500;
  const message = (error && error.reason) || "Internal server error";
  const errors = error && Array.isArray(error.errors) ? error.errors : undefined;

  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
    data: {},
    error: {},
  });
}

module.exports = {
  sendSuccess,
  sendError,
};
