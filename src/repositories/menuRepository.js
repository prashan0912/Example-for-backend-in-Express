const { MenuItem } = require("../models/menuItem");

async function createMenuItem(itemDetails) {
  return MenuItem.create(itemDetails);
}

async function findMenuItemByItemId(itemId) {
  return MenuItem.findOne({ itemId }).select("-__v");
}

async function findMenuItemsByItemIds(itemIds) {
  return MenuItem.find({ itemId: { $in: itemIds } }).select("-__v -imagePublicId");
}

async function findMenuItems({ filter = {}, skip = 0, limit = 10 } = {}) {
  return MenuItem.find(filter)
    .select("-__v -imagePublicId")
    .sort({ category: 1, name: 1, _id: -1 })
    .skip(skip)
    .limit(limit);
}

async function countMenuItems(filter = {}) {
  return MenuItem.countDocuments(filter);
}

async function updateMenuItemByItemId(itemId, updates) {
  return MenuItem.findOneAndUpdate({ itemId }, updates, {
    new: true,
    runValidators: true,
  }).select("-__v");
}

async function deleteMenuItemByItemId(itemId) {
  return MenuItem.findOneAndDelete({ itemId }).select("-__v");
}

module.exports = {
  createMenuItem,
  findMenuItemByItemId,
  findMenuItemsByItemIds,
  findMenuItems,
  countMenuItems,
  updateMenuItemByItemId,
  deleteMenuItemByItemId,
};
