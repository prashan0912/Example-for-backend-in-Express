const {
  createNewMenuItem,
  getMenuList,
  getMenuItem,
  updateMenuItem,
  removeMenuItem,
} = require("../services/menuService");
const { sendSuccess, sendError } = require("../utils/httpResponse");

async function createMenu(req, res) {
  try {
    const item = await createNewMenuItem(req.body, req.file);
    return sendSuccess(res, 201, item, "Menu item created successfully");
  } catch (error) {
    return sendError(res, error);
  }
}

async function getMenu(req, res) {
  try {
    const result = await getMenuList(req.validatedQuery);
    return sendSuccess(res, 200, result);
  } catch (error) {
    return sendError(res, error);
  }
}

async function getMenuById(req, res) {
  try {
    const item = await getMenuItem(req.params.itemId);
    return sendSuccess(res, 200, item);
  } catch (error) {
    return sendError(res, error);
  }
}

async function updateMenu(req, res) {
  try {
    const item = await updateMenuItem(req.params.itemId, req.body, req.file);
    return sendSuccess(res, 200, item, "Menu item updated successfully");
  } catch (error) {
    return sendError(res, error);
  }
}

async function deleteMenu(req, res) {
  try {
    const item = await removeMenuItem(req.params.itemId);
    return sendSuccess(res, 200, item, "Menu item deleted successfully");
  } catch (error) {
    return sendError(res, error);
  }
}

module.exports = {
  createMenu,
  getMenu,
  getMenuById,
  updateMenu,
  deleteMenu,
};
