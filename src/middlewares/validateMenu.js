const validateBody = require("./validateBody");
const validateParam = require("./validateParam");
const validateQuery = require("./validateQuery");
const {
  validateCreateMenuItemInput,
  validateUpdateMenuItemInput,
  validateMenuQueryInput,
} = require("../validators/menuValidator");
const { ITEM_ID_REGEX } = require("../utils/idGenerator");

const validateCreateMenuItem = validateBody(validateCreateMenuItemInput);
const validateUpdateMenuItem = validateBody(validateUpdateMenuItemInput);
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
