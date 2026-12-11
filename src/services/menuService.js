const { generateItemId } = require("../utils/idGenerator");
const { buildPaginationMeta } = require("../utils/pagination");
const {
  uploadImageBuffer,
  deleteImageByPublicId,
} = require("./cloudinaryService");
const {
  createMenuItem,
  findMenuItemByItemId,
  findMenuItems,
  countMenuItems,
  updateMenuItemByItemId,
  deleteMenuItemByItemId,
} = require("../repositories/menuRepository");

function toPublicMenuItem(doc) {
  if (!doc) return doc;
  const raw = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete raw.__v;
  delete raw.imagePublicId;
  return raw;
}

async function createNewMenuItem(details, imageFile) {
  const itemId = details.itemId || generateItemId();
  const payload = {
    ...details,
    itemId,
  };

  let uploadedImage = null;
  if (imageFile && imageFile.buffer) {
    uploadedImage = await uploadImageBuffer(imageFile.buffer);
    payload.imageUrl = uploadedImage.url;
    payload.imagePublicId = uploadedImage.publicId;
  }

  try {
    const created = await createMenuItem(payload);
    return toPublicMenuItem(created);
  } catch (error) {
    if (uploadedImage && uploadedImage.publicId) {
      await deleteImageByPublicId(uploadedImage.publicId);
    }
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
  return toPublicMenuItem(item);
}

async function updateMenuItem(itemId, updates, imageFile) {
  const existing = await findMenuItemByItemId(itemId);
  if (!existing) {
    throw { reason: "Menu item not found", statusCode: 404 };
  }

  const nextUpdates = { ...updates };
  let uploadedImage = null;

  if (imageFile && imageFile.buffer) {
    uploadedImage = await uploadImageBuffer(imageFile.buffer);
    nextUpdates.imageUrl = uploadedImage.url;
    nextUpdates.imagePublicId = uploadedImage.publicId;
  }

  try {
    const updated = await updateMenuItemByItemId(itemId, nextUpdates);
    if (!updated) {
      throw { reason: "Menu item not found", statusCode: 404 };
    }

    if (uploadedImage && existing.imagePublicId) {
      await deleteImageByPublicId(existing.imagePublicId);
    }

    return toPublicMenuItem(updated);
  } catch (error) {
    if (uploadedImage && uploadedImage.publicId) {
      await deleteImageByPublicId(uploadedImage.publicId);
    }
    throw error;
  }
}

async function removeMenuItem(itemId) {
  const deleted = await deleteMenuItemByItemId(itemId);
  if (!deleted) {
    throw { reason: "Menu item not found", statusCode: 404 };
  }

  if (deleted.imagePublicId) {
    await deleteImageByPublicId(deleted.imagePublicId);
  }

  return toPublicMenuItem(deleted);
}

module.exports = {
  createNewMenuItem,
  getMenuList,
  getMenuItem,
  updateMenuItem,
  removeMenuItem,
};
