const { isPlainObject } = require("../utils/validation");

/**
 * Validates and normalizes login credentials without HTTP coupling.
 * @param {unknown} body
 * @returns {{ isValid: true, data: { email: string, password: string } } | { isValid: false, message: string }}
 */
function validateLoginInput(body) {
  if (!isPlainObject(body)) {
    return {
      isValid: false,
      message: "Request body must be an object",
    };
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body.password;

  if (!email || typeof password !== "string" || password.length === 0) {
    return {
      isValid: false,
      message: "Email and password are required",
    };
  }

  return {
    isValid: true,
    data: { email, password },
  };
}

module.exports = {
  validateLoginInput,
};
