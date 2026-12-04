const USER_NAME_MIN_LENGTH = 5;
const USER_NAME_MAX_LENGTH = 20;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

/**
 * Checks whether the given value is a non-null, non-array object.
 * @param {unknown} value
 * @returns {boolean}
 */
function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Extracts and normalizes registration fields from a request payload.
 * @param {Record<string, unknown>} body
 * @returns {{ userName: string, email: string, password: unknown }}
 */
function sanitizeRegisterInput(body) {
  return {
    userName: typeof body.userName === "string" ? body.userName.trim() : "",
    email: typeof body.email === "string" ? body.email.trim().toLowerCase() : "",
    password: body.password,
  };
}

/**
 * Validates the normalized userName field.
 * @param {string} userName
 * @returns {string | null}
 */
function validateUserName(userName) {
  if (
    userName.length < USER_NAME_MIN_LENGTH ||
    userName.length > USER_NAME_MAX_LENGTH
  ) {
    return `userName must be between ${USER_NAME_MIN_LENGTH} and ${USER_NAME_MAX_LENGTH} characters`;
  }
  return null;
}

/**
 * Validates the normalized email field.
 * @param {string} email
 * @returns {string | null}
 */
function validateEmail(email) {
  if (!EMAIL_REGEX.test(email)) {
    return "Please provide a valid email address";
  }
  return null;
}

/**
 * Validates the password type and strength requirements.
 * @param {unknown} password
 * @returns {string | null}
 */
function validatePassword(password) {
  if (typeof password !== "string" || !PASSWORD_REGEX.test(password)) {
    return "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character";
  }
  return null;
}

/**
 * Validates and sanitizes a registration payload without HTTP coupling.
 * @param {unknown} body
 * @returns {{ isValid: true, data: { userName: string, email: string, password: string } } | { isValid: false, message: string, errors?: string[] }}
 */
function validateRegisterInput(body) {
  if (!isPlainObject(body)) {
    return {
      isValid: false,
      message: "Request body must be an object",
    };
  }

  const sanitizedData = sanitizeRegisterInput(body);
  const fieldValidations = [
    [validateUserName, sanitizedData.userName],
    [validateEmail, sanitizedData.email],
    [validatePassword, sanitizedData.password],
  ];

  const errors = fieldValidations
    .map(([validate, value]) => validate(value))
    .filter(Boolean);

  if (errors.length > 0) {
    return {
      isValid: false,
      message: "Invalid registration data",
      errors,
    };
  }

  return {
    isValid: true,
    data: sanitizedData,
  };
}

module.exports = {
  isPlainObject,
  sanitizeRegisterInput,
  validateUserName,
  validateEmail,
  validatePassword,
  validateRegisterInput,
};
