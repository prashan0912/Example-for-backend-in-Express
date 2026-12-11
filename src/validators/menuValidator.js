const { ITEM_ID_REGEX } = require("../utils/idGenerator");
const { isPlainObject, parseBooleanFilter } = require("../utils/validation");
const { parsePaginationParams } = require("../utils/pagination");
const { MENU_CATEGORIES, PRICE_SIZES } = require("../models/menuItem");

const UPDATABLE_FIELDS = [
  "name",
  "description",
  "category",
  "isVeg",
  "prices",
  "imageUrl",
  "isAvailable",
];

/**
 * Sanitizes and validates a prices object.
 * @param {unknown} rawPrices
 * @returns {{ value?: Record<string, number>, error?: string }}
 */
function parsePrices(rawPrices) {
  if (!isPlainObject(rawPrices)) {
    return { error: "prices must be an object with size keys (small, medium, large, regular)" };
  }

  const sanitized = {};
  for (const [key, val] of Object.entries(rawPrices)) {
    if (!PRICE_SIZES.includes(key)) {
      return { error: `Invalid price size '${key}'. Allowed sizes: ${PRICE_SIZES.join(", ")}` };
    }
    if (typeof val !== "number" || !Number.isFinite(val) || val <= 0) {
      return { error: `prices.${key} must be a positive number` };
    }
    sanitized[key] = val;
  }

  if (Object.keys(sanitized).length === 0) {
    return { error: "prices must include at least one size price" };
  }

  return { value: sanitized };
}

/**
 * Validates optional string fields with max length constraints.
 * @param {unknown} value
 * @param {string} fieldName
 * @param {number} maxLength
 */
function validateOptionalString(value, fieldName, maxLength) {
  if (typeof value !== "string") {
    return { error: `${fieldName} must be a string` };
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    return { error: `${fieldName} must be at most ${maxLength} characters` };
  }
  return { value: trimmed };
}

/**
 * Validates fields present on a create or update menu item payload.
 * @param {Record<string, unknown>} body
 * @param {{ isUpdate: boolean }} options
 */
function validateMenuFields(body, { isUpdate }) {
  const errors = [];
  const data = {};

  if (!isUpdate && body.itemId !== undefined) {
    const normalizedId = typeof body.itemId === "string" ? body.itemId.trim().toUpperCase() : "";
    if (!ITEM_ID_REGEX.test(normalizedId)) {
      errors.push("itemId must match format ITM-XXXXXX");
    } else {
      data.itemId = normalizedId;
    }
  }

  if (!isUpdate || body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (name.length < 2 || name.length > 80) {
      errors.push("name must be between 2 and 80 characters");
    } else {
      data.name = name;
    }
  }

  if (!isUpdate || body.category !== undefined) {
    if (!MENU_CATEGORIES.includes(body.category)) {
      errors.push(`category must be one of: ${MENU_CATEGORIES.join(", ")}`);
    } else {
      data.category = body.category;
    }
  }

  if (!isUpdate || body.prices !== undefined) {
    const parsed = parsePrices(body.prices);
    if (parsed.error) {
      errors.push(parsed.error);
    } else {
      data.prices = parsed.value;
    }
  }

  if (body.description !== undefined) {
    const res = validateOptionalString(body.description, "description", 300);
    if (res.error) errors.push(res.error);
    else data.description = res.value;
  }

  if (body.imageUrl !== undefined) {
    const res = validateOptionalString(body.imageUrl, "imageUrl", 500);
    if (res.error) errors.push(res.error);
    else data.imageUrl = res.value;
  }

  if (body.isVeg !== undefined) {
    if (typeof body.isVeg !== "boolean") errors.push("isVeg must be a boolean");
    else data.isVeg = body.isVeg;
  }

  if (body.isAvailable !== undefined) {
    if (typeof body.isAvailable !== "boolean") errors.push("isAvailable must be a boolean");
    else data.isAvailable = body.isAvailable;
  }

  return { data, errors };
}

/**
 * Validates a create menu item payload.
 * @param {unknown} body
 */
function validateCreateMenuItemInput(body) {
  if (!isPlainObject(body)) {
    return { isValid: false, message: "Request body must be an object" };
  }

  const { data, errors } = validateMenuFields(body, { isUpdate: false });
  if (errors.length > 0) {
    return { isValid: false, message: "Invalid menu item data", errors };
  }

  return { isValid: true, data };
}

/**
 * Validates a partial update menu item payload.
 * @param {unknown} body
 */
function validateUpdateMenuItemInput(body, { hasFile = false } = {}) {
  if (!isPlainObject(body)) {
    return { isValid: false, message: "Request body must be an object" };
  }

  const hasUpdatableField = UPDATABLE_FIELDS.some((field) => body[field] !== undefined);
  if (!hasUpdatableField && !hasFile) {
    return {
      isValid: false,
      message: "At least one updatable field or image file is required",
    };
  }

  if (!hasUpdatableField && hasFile) {
    return { isValid: true, data: {} };
  }

  const { data, errors } = validateMenuFields(body, { isUpdate: true });
  if (errors.length > 0) {
    return { isValid: false, message: "Invalid menu item update data", errors };
  }

  return { isValid: true, data };
}

/**
 * Validates and builds menu filter + pagination options from query parameters.
 * @param {Record<string, unknown>} [query]
 */
function validateMenuQueryInput(query = {}) {
  const errors = [];
  const filter = {};

  if (query.category !== undefined && query.category !== "") {
    if (!MENU_CATEGORIES.includes(query.category)) {
      errors.push(`category must be one of: ${MENU_CATEGORIES.join(", ")}`);
    } else {
      filter.category = query.category;
    }
  }

  for (const field of ["isVeg", "isAvailable"]) {
    const parsed = parseBooleanFilter(query[field], field);
    if (parsed.error) errors.push(parsed.error);
    else if (parsed.value !== undefined) filter[field] = parsed.value;
  }

  let pagination;
  try {
    pagination = parsePaginationParams(query, { defaultLimit: 10 });
  } catch (error) {
    errors.push(error.reason || "Invalid pagination parameters");
  }

  if (errors.length > 0) {
    return { isValid: false, message: "Invalid menu query parameters", errors };
  }

  return {
    isValid: true,
    data: {
      filter,
      ...pagination,
    },
  };
}

module.exports = {
  validateCreateMenuItemInput,
  validateUpdateMenuItemInput,
  validateMenuQueryInput,
};
