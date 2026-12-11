const jwt = require("jsonwebtoken");
const serverConfig = require("../config/serverConfig");
const { sendError } = require("../utils/httpResponse");

function authenticate(req, res, next) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return sendError(res, {
      statusCode: 401,
      reason: "Bearer token is required",
    });
  }

  if (!serverConfig.JWT_SECRET) {
    return sendError(res, {
      statusCode: 500,
      reason: "Authentication is not configured",
    });
  }

  try {
    const payload = jwt.verify(token, serverConfig.JWT_SECRET);
    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !["user", "admin"].includes(payload.role)
    ) {
      return sendError(res, {
        statusCode: 401,
        reason: "Invalid or expired token",
      });
    }

    req.auth = {
      userId: payload.sub,
      role: payload.role,
    };
    return next();
  } catch {
    return sendError(res, {
      statusCode: 401,
      reason: "Invalid or expired token",
    });
  }
}

function requireAdmin(req, res, next) {
  if (!req.auth || req.auth.role !== "admin") {
    return sendError(res, {
      statusCode: 403,
      reason: "Admin access required",
    });
  }

  return next();
}

module.exports = {
  authenticate,
  requireAdmin,
};
