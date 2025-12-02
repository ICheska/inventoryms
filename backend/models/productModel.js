import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String },
    // Added company for sales recording consistency
    company: { type: String, default: "N/A" },
    category: { type: String, default: "General" },

    price: { type: Number, required: true },

    // IMPORTANT: Added Cost for Profit Calculation
    cost: { type: Number, required: true, default: 0 },

    // Using 'stock' as per your preference
    stock: { type: Number, required: true, default: 0 },

    description: { type: String },
    lowStockThreshold: { type: Number, default: 10 },
    image: { type: String },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  { timestamps: true }
);

// Anti-crash fix: Check if model exists before compiling
const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
