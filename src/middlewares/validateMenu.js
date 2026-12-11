const validateBody = require("./validateBody");
const validateParam = require("./validateParam");
const validateQuery = require("./validateQuery");
const {
  validateCreateMenuItemInput,
  validateUpdateMenuItemInput,
  validateMenuQueryInput,
} = require("../validators/menuValidator");
const { ITEM_ID_REGEX } = require("../utils/idGenerator");

/**
 * Normalizes JSON/boolean string fields for multipart/form-data menu requests
 * before passing req.body into pure menu validators.
 */
function normalizeMultipartMenuBody(body, req) {
  if (!req || !req.is("multipart/form-data") || !body || typeof body !== "object") {
    return body;
  }

  const normalized = { ...body };

  if (typeof normalized.prices === "string") {
    try {
      normalized.prices = JSON.parse(normalized.prices);
    } catch {
      // Keep raw string so menuValidator returns a structured 400 validation error.
    }
  }

  for (const boolField of ["isVeg", "isAvailable"]) {
    if (normalized[boolField] === "true") {
      normalized[boolField] = true;
    } else if (normalized[boolField] === "false") {
      normalized[boolField] = false;
    }
  }

  return normalized;
}

const validateCreateMenuItem = validateBody((body, req) =>
  validateCreateMenuItemInput(normalizeMultipartMenuBody(body, req)),
);
const validateUpdateMenuItem = validateBody((body, req) =>
  validateUpdateMenuItemInput(normalizeMultipartMenuBody(body, req), {
    hasFile: Boolean(req && req.file),
  }),
);
const validateMenuQuery = validateQuery(validateMenuQueryInput);
const validateItemIdParam = validateParam(
  "itemId",
  ITEM_ID_REGEX,
  "Invalid itemId format (expected ITM-XXXXXX)",
);

module.exports = {
  validateCreateMenuItem,
  validateUpdateMenuItem,
  validateMenuQuery,
  validateItemIdParam,
};
