const crypto = require("crypto");

const ITEM_ID_REGEX = /^ITM-[A-Z0-9]{6}$/;
const ORDER_ID_REGEX = /^ORD-\d{8}-[A-Z0-9]{6}$/;

const ALPHANUMERIC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/**
 * Generates an uppercase alphanumeric string of the requested length.
 * @param {number} length
 * @returns {string}
 */
function randomCode(length) {
  const bytes = crypto.randomBytes(length);
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += ALPHANUMERIC[bytes[i] % ALPHANUMERIC.length];
  }
  return code;
}

/**
 * Generates a unique-format menu item identifier (ITM-XXXXXX).
 * @returns {string}
 */
function generateItemId() {
  return `ITM-${randomCode(6)}`;
}

/**
 * Generates a takeaway order identifier (ORD-YYYYMMDD-XXXXXX).
 * @param {Date} [date]
 * @returns {string}
 */
function generateOrderId(date = new Date()) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `ORD-${year}${month}${day}-${randomCode(6)}`;
}

module.exports = {
  ITEM_ID_REGEX,
  ORDER_ID_REGEX,
  generateItemId,
  generateOrderId,
};
