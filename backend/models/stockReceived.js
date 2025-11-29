import mongoose from "mongoose";

const stockReceivedSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  supplier: { type: String, required: false },
quantity: { type: Number, required: true },
costPrice: { type: Number, required: false },
    dateReceived: { type: Date, default: Date.now },
   user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false }
  },
  { timestamps: true }
);

export default mongoose.model("StockReceived", stockReceivedSchema);
