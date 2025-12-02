import mongoose from "mongoose";

const salesSchema = new mongoose.Schema(
  {
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: { type: String, required: true },
        company: { type: String },
        price: { type: Number, required: true },
        cost: { type: Number, required: true },
        quantity: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },

    totalProfit: {
      type: Number,
      default: 0,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Status: True kapag na-approve na ni Admin at naibalik na ang stock
    refunded: {
      type: Boolean,
      default: false,
    },

    // Status para sa Request Workflow
    // "None" = Normal sale
    // "Pending" = Nag-request si User
    // "Approved" = In-accept ni Admin (refunded: true)
    // "Rejected" = Tinanggihan ni Admin
    refundStatus: {
      type: String,
      enum: ["None", "Pending", "Approved", "Rejected"],
      default: "None",
    },
  },
  { timestamps: true }
);

// Anti-crash fix (OverwriteModelError prevention)
const Sale = mongoose.models.Sale || mongoose.model("Sale", salesSchema);

export default Sale;
