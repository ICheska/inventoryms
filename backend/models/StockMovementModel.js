import mongoose from "mongoose";

const stockMovementSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // Optional: Only for Stock In
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: false,
    },

    type: {
      type: String,
      enum: ["IN", "OUT"], // IN = Stock In, OUT = Stock Out/Sale/Damage
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
    },

    // NEW FIELD: Snapshots the total stock AFTER this action
    // (Useful to see history: "Stock became 50 after adding 10")
    balanceAfter: {
      type: Number,
      required: false,
    },

    notes: {
      type: String,
      default: "",
    },

    invoiceNumber: {
      type: String,
      default: "",
    },

    date: {
      type: Date,
      default: Date.now,
    },

    // Who performed the action?
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// --- ANTI-CRASH FIX (Important!) ---
const StockMovement =
  mongoose.models.StockMovement ||
  mongoose.model("StockMovement", stockMovementSchema);

export default StockMovement;
