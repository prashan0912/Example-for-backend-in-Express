const express = require("express");
const {
  createOrder,
  getMyOrders,
  getOrders,
  getOrder,
  updateOrderStatus,
} = require("../controllers/orderController");
const { authenticate, requireAdmin } = require("../middlewares/authenticate");
const {
  validateCreateOrder,
  validateOrderStatus,
  validateOrderQuery,
  validateOrderIdParam,
} = require("../middlewares/validateOrder");

const orderRouter = express.Router();

orderRouter.post("/", authenticate, validateCreateOrder, createOrder);
orderRouter.get("/my", authenticate, validateOrderQuery, getMyOrders);
orderRouter.get("/", authenticate, requireAdmin, validateOrderQuery, getOrders);
orderRouter.get("/:orderId", authenticate, validateOrderIdParam, getOrder);
orderRouter.patch(
  "/:orderId/status",
  authenticate,
  requireAdmin,
  validateOrderIdParam,
  validateOrderStatus,
  updateOrderStatus,
);

module.exports = orderRouter;
