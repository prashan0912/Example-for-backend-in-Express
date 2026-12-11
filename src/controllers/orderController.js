const {
  placeTakeawayOrder,
  getUserOrders,
  getAllOrders,
  getOrderById,
  changeOrderStatus,
} = require("../services/orderService");
const { sendSuccess, sendError } = require("../utils/httpResponse");

async function createOrder(req, res) {
  try {
    const order = await placeTakeawayOrder(req.auth.userId, req.body);
    return sendSuccess(res, 201, order, "Takeaway order placed successfully");
  } catch (error) {
    return sendError(res, error);
  }
}

async function getMyOrders(req, res) {
  try {
    const result = await getUserOrders(req.auth.userId, req.validatedQuery);
    return sendSuccess(res, 200, result);
  } catch (error) {
    return sendError(res, error);
  }
}

async function getOrders(req, res) {
  try {
    const result = await getAllOrders(req.validatedQuery);
    return sendSuccess(res, 200, result);
  } catch (error) {
    return sendError(res, error);
  }
}

async function getOrder(req, res) {
  try {
    const order = await getOrderById(req.params.orderId, req.auth);
    return sendSuccess(res, 200, order);
  } catch (error) {
    return sendError(res, error);
  }
}

async function updateOrderStatus(req, res) {
  try {
    const order = await changeOrderStatus(req.params.orderId, req.body.status);
    return sendSuccess(res, 200, order, "Order status updated successfully");
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getOrders,
  getOrder,
  updateOrderStatus,
};
