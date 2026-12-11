const express = require("express");
const {
  createMenu,
  getMenu,
  getMenuById,
  updateMenu,
  deleteMenu,
} = require("../controllers/menuController");
const { authenticate, requireAdmin } = require("../middlewares/authenticate");
const {
  validateCreateMenuItem,
  validateUpdateMenuItem,
  validateMenuQuery,
  validateItemIdParam,
} = require("../middlewares/validateMenu");
const { uploadSingleImage } = require("../middlewares/uploadImage");

const uploadMenuImage = uploadSingleImage("image");

const menuRouter = express.Router();

menuRouter.get("/", validateMenuQuery, getMenu);
menuRouter.get("/:itemId", validateItemIdParam, getMenuById);
menuRouter.post(
  "/",
  authenticate,
  requireAdmin,
  uploadMenuImage,
  validateCreateMenuItem,
  createMenu,
);
menuRouter.patch(
  "/:itemId",
  authenticate,
  requireAdmin,
  validateItemIdParam,
  uploadMenuImage,
  validateUpdateMenuItem,
  updateMenu,
);
menuRouter.delete("/:itemId", authenticate, requireAdmin, validateItemIdParam, deleteMenu);

module.exports = menuRouter;
