const { Order } = require("../models/order");

async function createOrder(orderData) {
  return Order.create(orderData);
}

async function findOrderByOrderId(orderId) {
  return Order.findOne({ orderId })
    .select("-__v")
    .populate("user", "userName email");
}

async function findOrders({ filter = {}, skip = 0, limit = 10 } = {}) {
  return Order.find(filter)
    .select("-__v")
    .populate("user", "userName email")
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit);
}

async function countOrders(filter = {}) {
  return Order.countDocuments(filter);
}

async function updateOrderStatusByOrderId(orderId, status) {
  return Order.findOneAndUpdate(
    { orderId },
    { status },
    { new: true, runValidators: true },
  )
    .select("-__v")
    .populate("user", "userName email");
}

module.exports = {
  createOrder,
  findOrderByOrderId,
  findOrders,
  countOrders,
  updateOrderStatusByOrderId,
};
