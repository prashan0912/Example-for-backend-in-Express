const { generateOrderId } = require("../utils/idGenerator");
const { buildPaginationMeta } = require("../utils/pagination");
const { findMenuItemsByItemIds } = require("../repositories/menuRepository");
const {
  createOrder,
  findOrderByOrderId,
  findOrders,
  countOrders,
  updateOrderStatusByOrderId,
} = require("../repositories/orderRepository");

const ALLOWED_STATUS_TRANSITIONS = {
  pending: ["preparing", "cancelled"],
  preparing: ["ready_for_pickup", "cancelled"],
  ready_for_pickup: ["picked_up"],
  picked_up: [],
  cancelled: [],
};

/**
 * Resolves requested items against persisted menu items and computes the total amount on the server.
 * @param {Array<{ itemId: string, size: string, quantity: number }>} requestedItems
 */
async function buildOrderItemsAndTotal(requestedItems) {
  const uniqueItemIds = [...new Set(requestedItems.map((item) => item.itemId))];
  const menuItems = await findMenuItemsByItemIds(uniqueItemIds);
  const menuMap = new Map(menuItems.map((item) => [item.itemId, item]));

  let totalAmount = 0;
  const resolvedItems = requestedItems.map(({ itemId, size, quantity }) => {
    const menuItem = menuMap.get(itemId);
    if (!menuItem) {
      throw { reason: `Menu item '${itemId}' not found`, statusCode: 404 };
    }
    if (!menuItem.isAvailable) {
      throw { reason: `${menuItem.name} is currently unavailable`, statusCode: 400 };
    }

    const unitPrice = menuItem.prices && menuItem.prices[size];
    if (typeof unitPrice !== "number" || unitPrice <= 0) {
      throw {
        reason: `Size '${size}' is not available for ${menuItem.name}`,
        statusCode: 400,
      };
    }

    totalAmount += unitPrice * quantity;
    return {
      menuItem: menuItem._id,
      itemId: menuItem.itemId,
      name: menuItem.name,
      size,
      quantity,
      unitPrice,
    };
  });

  return {
    items: resolvedItems,
    totalAmount: Math.round(totalAmount * 100) / 100,
  };
}

async function placeTakeawayOrder(userId, orderInput) {
  const { items, totalAmount } = await buildOrderItemsAndTotal(orderInput.items);

  const created = await createOrder({
    orderId: generateOrderId(),
    user: userId,
    items,
    totalAmount,
    pickupNotes: orderInput.pickupNotes,
    paymentMethod: orderInput.paymentMethod,
  });

  const result = typeof created.toObject === "function" ? created.toObject() : created;
  delete result.__v;
  return result;
}

async function getPaginatedOrders(
  baseFilter,
  { filter = {}, page = 1, limit = 10, skip = 0 } = {},
) {
  const combinedFilter = { ...baseFilter, ...filter };
  const [orders, totalItems] = await Promise.all([
    findOrders({ filter: combinedFilter, skip, limit }),
    countOrders(combinedFilter),
  ]);

  return {
    orders,
    pagination: buildPaginationMeta({ totalItems, page, limit }),
  };
}

async function getUserOrders(userId, queryOptions = {}) {
  return getPaginatedOrders({ user: userId }, queryOptions);
}

async function getAllOrders(queryOptions = {}) {
  return getPaginatedOrders({}, queryOptions);
}

async function getOrderById(orderId, auth) {
  const order = await findOrderByOrderId(orderId);
  if (!order) {
    throw { reason: "Order not found", statusCode: 404 };
  }

  const ownerId =
    order.user && order.user._id ? order.user._id.toString() : String(order.user);
  if (auth.role !== "admin" && ownerId !== auth.userId) {
    throw { reason: "Access denied", statusCode: 403 };
  }

  return order;
}

async function changeOrderStatus(orderId, nextStatus) {
  const order = await findOrderByOrderId(orderId);
  if (!order) {
    throw { reason: "Order not found", statusCode: 404 };
  }

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[order.status] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw {
      reason: `Cannot change order status from '${order.status}' to '${nextStatus}'`,
      statusCode: 400,
    };
  }

  return updateOrderStatusByOrderId(orderId, nextStatus);
}

module.exports = {
  placeTakeawayOrder,
  getUserOrders,
  getAllOrders,
  getOrderById,
  changeOrderStatus,
};
