const validateBody = require("./validateBody");
const validateParam = require("./validateParam");
const validateQuery = require("./validateQuery");
const {
  validateCreateOrderInput,
  validateOrderStatusInput,
  validateOrderQueryInput,
} = require("../validators/orderValidator");
const { ORDER_ID_REGEX } = require("../utils/idGenerator");

const validateCreateOrder = validateBody(validateCreateOrderInput);
const validateOrderStatus = validateBody(validateOrderStatusInput);
const validateOrderQuery = validateQuery(validateOrderQueryInput);
const validateOrderIdParam = validateParam(
  "orderId",
  ORDER_ID_REGEX,
  "Invalid orderId format (expected ORD-YYYYMMDD-XXXXXX)",
);

module.exports = {
  validateCreateOrder,
  validateOrderStatus,
  validateOrderQuery,
  validateOrderIdParam,
};
