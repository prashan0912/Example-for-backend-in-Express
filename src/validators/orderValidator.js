const { ITEM_ID_REGEX } = require("../utils/idGenerator");
const { isPlainObject } = require("../utils/validation");
const { parsePaginationParams } = require("../utils/pagination");
const { PRICE_SIZES } = require("../models/menuItem");
const { ORDER_STATUSES, PAYMENT_METHODS } = require("../models/order");

const MAX_ORDER_ITEMS = 50;
const MAX_ITEM_QUANTITY = 50;

/**
 * Validates and normalizes a single order item input.
 * @param {unknown} rawItem
 * @param {number} index
 */
function validateOrderItem(rawItem, index) {
  if (!isPlainObject(rawItem)) {
    return { error: `items[${index}] must be an object` };
  }

  const itemId = typeof rawItem.itemId === "string" ? rawItem.itemId.trim().toUpperCase() : "";
  if (!ITEM_ID_REGEX.test(itemId)) {
    return { error: `items[${index}].itemId must match format ITM-XXXXXX` };
  }

  const size = rawItem.size === undefined ? "regular" : rawItem.size;
  if (!PRICE_SIZES.includes(size)) {
    return {
      error: `items[${index}].size must be one of: ${PRICE_SIZES.join(", ")}`,
    };
  }

  const quantity = rawItem.quantity;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ITEM_QUANTITY) {
    return {
      error: `items[${index}].quantity must be an integer between 1 and ${MAX_ITEM_QUANTITY}`,
    };
  }

  return {
    value: { itemId, size, quantity },
  };
}

/**
 * Validates a takeaway order creation payload.
 * @param {unknown} body
 */
function validateCreateOrderInput(body) {
  if (!isPlainObject(body)) {
    return { isValid: false, message: "Request body must be an object" };
  }

  const errors = [];
  const sanitizedItems = [];

  if (!Array.isArray(body.items) || body.items.length === 0) {
    errors.push("items must be a non-empty array");
  } else if (body.items.length > MAX_ORDER_ITEMS) {
    errors.push(`items cannot exceed ${MAX_ORDER_ITEMS} entries`);
  } else {
    body.items.forEach((rawItem, index) => {
      const result = validateOrderItem(rawItem, index);
      if (result.error) errors.push(result.error);
      else sanitizedItems.push(result.value);
    });
  }

  let pickupNotes = "";
  if (body.pickupNotes !== undefined) {
    if (typeof body.pickupNotes !== "string") {
      errors.push("pickupNotes must be a string");
    } else {
      pickupNotes = body.pickupNotes.trim();
      if (pickupNotes.length > 300) {
        errors.push("pickupNotes must be at most 300 characters");
      }
    }
  }

  let paymentMethod = "pay_at_counter";
  if (body.paymentMethod !== undefined) {
    if (!PAYMENT_METHODS.includes(body.paymentMethod)) {
      errors.push(`paymentMethod must be one of: ${PAYMENT_METHODS.join(", ")}`);
    } else {
      paymentMethod = body.paymentMethod;
    }
  }

  if (errors.length > 0) {
    return { isValid: false, message: "Invalid order data", errors };
  }

  return {
    isValid: true,
    data: {
      items: sanitizedItems,
      pickupNotes,
      paymentMethod,
    },
  };
}

/**
 * Validates an order status update payload.
 * @param {unknown} body
 */
function validateOrderStatusInput(body) {
  if (!isPlainObject(body)) {
    return { isValid: false, message: "Request body must be an object" };
  }

  if (!ORDER_STATUSES.includes(body.status)) {
    return {
      isValid: false,
      message: `status must be one of: ${ORDER_STATUSES.join(", ")}`,
    };
  }

  return {
    isValid: true,
    data: { status: body.status },
  };
}

/**
 * Validates and builds order filter + pagination options from query parameters.
 * @param {Record<string, unknown>} [query]
 */
function validateOrderQueryInput(query = {}) {
  const errors = [];
  const filter = {};

  if (query.status !== undefined && query.status !== "") {
    if (!ORDER_STATUSES.includes(query.status)) {
      errors.push(`status must be one of: ${ORDER_STATUSES.join(", ")}`);
    } else {
      filter.status = query.status;
    }
  }

  let pagination;
  try {
    pagination = parsePaginationParams(query, { defaultLimit: 10 });
  } catch (error) {
    errors.push(error.reason || "Invalid pagination parameters");
  }

  if (errors.length > 0) {
    return { isValid: false, message: "Invalid order query parameters", errors };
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
  validateCreateOrderInput,
  validateOrderStatusInput,
  validateOrderQueryInput,
};
