import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier", // Make sure you have a Supplier Model
      required: false,
    },
    quantity: { type: Number, required: true },
    type: { type: String, enum: ["IN", "OUT"], default: "IN" }, // IN = Stock In, OUT = Stock Out/Sale
    invoice: { type: String },
    date: { type: Date, default: Date.now },
    notes: { type: String },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

const Inventory =
  mongoose.models.Inventory || mongoose.model("Inventory", inventorySchema);
export default Inventory;
