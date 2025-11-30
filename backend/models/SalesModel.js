import mongoose from "mongoose";

const salesSchema = new mongoose.Schema(
  {
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        name: String,
        company: String,
        price: Number,
        cost: Number,
        quantity: Number,
        total: Number,
      },
    ],
    
    totalAmount: Number,
    totalProfit: Number,

     createdBy: {                          // <<<<<< ADD HERE
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    refunded: {
      type: Boolean,
      default: false,
    },
    
    refunded: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Sale", salesSchema);














/*import mongoose from "mongoose";

const salesSchema = new mongoose.Schema(
  {
    items: [
      {
        _id: String,
        name: String,
        company: String,
        price: Number,
        quantity: Number,
        total: Number,
      },
    ],
    totalAmount: Number,
  },
  { timestamps: true }
);

export default mongoose.model("Sale", salesSchema);*/
