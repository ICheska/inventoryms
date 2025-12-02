import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    contact: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: false, // Ginawa kong optional, pero pwede mong gawing true kung required
    },
    address: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// --- FIX: Check muna kung existing na ang model bago i-compile ---
const Supplier =
  mongoose.models.Supplier || mongoose.model("Supplier", supplierSchema);

export default Supplier;
