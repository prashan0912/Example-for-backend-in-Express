const mongoose = require("mongoose");
const { ORDER_ID_REGEX, ITEM_ID_REGEX } = require("../utils/idGenerator");
const { PRICE_SIZES } = require("../models/menuItem");

const ORDER_STATUSES = [
  "pending",
  "preparing",
  "ready_for_pickup",
  "picked_up",
  "cancelled",
];
const PAYMENT_METHODS = ["pay_at_counter", "online"];
const PAYMENT_STATUSES = ["pending", "paid", "failed"];

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },
    itemId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      match: [ITEM_ID_REGEX, "Invalid itemId format"],
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: String,
      required: true,
      enum: PRICE_SIZES,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0, "Unit price cannot be negative"],
    },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: [true, "orderId is required"],
      unique: true,
      uppercase: true,
      trim: true,
      match: [ORDER_ID_REGEX, "Invalid orderId format (expected ORD-YYYYMMDD-XXXXXX)"],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    items: {
      type: [orderItemSchema],
      required: [true, "Order items are required"],
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length > 0;
        },
        message: "Order must contain at least one item",
      },
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total amount cannot be negative"],
    },
    pickupNotes: {
      type: String,
      trim: true,
      maxlength: [300, "Pickup notes must be at most 300 characters"],
      default: "",
    },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: "pay_at_counter",
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "pending",
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

const Order = mongoose.model("Order", orderSchema);

module.exports = {
  Order,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
};
