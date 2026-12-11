const { generateItemId } = require("../utils/idGenerator");
const { buildPaginationMeta } = require("../utils/pagination");
const {
  createMenuItem,
  findMenuItemByItemId,
  findMenuItems,
  countMenuItems,
  updateMenuItemByItemId,
  deleteMenuItemByItemId,
} = require("../repositories/menuRepository");

async function createNewMenuItem(details) {
  const payload = {
    ...details,
    itemId: details.itemId || generateItemId(),
  };

  try {
    const created = await createMenuItem(payload);
    const result = typeof created.toObject === "function" ? created.toObject() : created;
    delete result.__v;
    return result;
  } catch (error) {
    if (error && error.code === 11000) {
      throw {
        reason: "Menu item with this itemId already exists",
        statusCode: 409,
      };
    }
    throw error;
  }
}

async function getMenuList({ filter = {}, page = 1, limit = 10, skip = 0 } = {}) {
  const [items, totalItems] = await Promise.all([
    findMenuItems({ filter, skip, limit }),
    countMenuItems(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ totalItems, page, limit }),
  };
}

async function getMenuItem(itemId) {
  const item = await findMenuItemByItemId(itemId);
  if (!item) {
    throw { reason: "Menu item not found", statusCode: 404 };
  }
  return item;
}

async function updateMenuItem(itemId, updates) {
  const updated = await updateMenuItemByItemId(itemId, updates);
  if (!updated) {
    throw { reason: "Menu item not found", statusCode: 404 };
  }
  return updated;
}

async function removeMenuItem(itemId) {
  const deleted = await deleteMenuItemByItemId(itemId);
  if (!deleted) {
    throw { reason: "Menu item not found", statusCode: 404 };
  }
  return deleted;
}

module.exports = {
  createNewMenuItem,
  getMenuList,
  getMenuItem,
  updateMenuItem,
  removeMenuItem,
};
