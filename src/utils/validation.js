/**
 * Checks whether the given value is a non-null, non-array object.
 * @param {unknown} value
 * @returns {boolean}
 */
function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Parses a boolean-like query parameter ('true' / 'false' / boolean).
 * @param {unknown} value
 * @param {string} fieldName
 * @returns {{ value: boolean | undefined, error?: string }}
 */
function parseBooleanFilter(value, fieldName) {
  if (value === undefined || value === "") {
    return { value: undefined };
  }
  if (value === "true" || value === true) {
    return { value: true };
  }
  if (value === "false" || value === false) {
    return { value: false };
  }
  return { error: `${fieldName} must be 'true' or 'false'` };
}

module.exports = {
  isPlainObject,
  parseBooleanFilter,
};
