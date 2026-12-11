const mongoose = require("mongoose");
const { ITEM_ID_REGEX } = require("../utils/idGenerator");

const MENU_CATEGORIES = ["pizza", "sides", "drinks", "desserts"];
const PRICE_SIZES = ["small", "medium", "large", "regular"];

const pricesSchema = new mongoose.Schema(
  {
    small: { type: Number, min: [1, "Price must be greater than 0"] },
    medium: { type: Number, min: [1, "Price must be greater than 0"] },
    large: { type: Number, min: [1, "Price must be greater than 0"] },
    regular: { type: Number, min: [1, "Price must be greater than 0"] },
  },
  { _id: false },
);

const menuItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: String,
      required: [true, "itemId is required"],
      unique: true,
      uppercase: true,
      trim: true,
      match: [ITEM_ID_REGEX, "Invalid itemId format (expected ITM-XXXXXX)"],
    },
    name: {
      type: String,
      required: [true, "Menu item name is required"],
      trim: true,
      minlength: [2, "Menu item name must be at least 2 characters"],
      maxlength: [80, "Menu item name must be at most 80 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description must be at most 300 characters"],
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: MENU_CATEGORIES,
    },
    isVeg: {
      type: Boolean,
      default: true,
    },
    prices: {
      type: pricesSchema,
      required: [true, "At least one size price is required"],
      validate: {
        validator(value) {
          if (!value) return false;
          return PRICE_SIZES.some(
            (size) => typeof value[size] === "number" && value[size] > 0,
          );
        },
        message: "prices must include at least one positive size price",
      },
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
    imagePublicId: {
      type: String,
      trim: true,
      default: "",
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const MenuItem = mongoose.model("MenuItem", menuItemSchema);

module.exports = {
  MenuItem,
  MENU_CATEGORIES,
  PRICE_SIZES,
};
