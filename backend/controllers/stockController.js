
import StockMovement from "../models/StockMovementModel.js";
import Product from "../models/productModel.js";

// ---------------------------------------------
// CREATE STOCK MOVEMENT (Admin Only)
// ---------------------------------------------
export const createStockMovement = async (req, res) => {
  try {
    const { productId, quantity, type } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // ⭐ FIX: Use correct field name "stock"
    if (type === "IN") {
      product.stock += quantity;
    } else if (type === "OUT") {
      if (product.stock < quantity) {
        return res
          .status(400)
          .json({ message: "Not enough stock to complete movement" });
      }
      product.stock -= quantity;
    } else {
      return res.status(400).json({ message: "Invalid movement type" });
    }

    await product.save();

    // ⭐ LOG STOCK MOVEMENT
    const movement = await StockMovement.create({
      product: productId,
      quantity,
      type,
      date: new Date(),

      // ⭐ User who performed the movement
      user: req.user._id,
    });

    res.status(201).json(movement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create stock movement" });
  }
};


// ---------------------------------------------
// GET ALL MOVEMENTS (Admin)
// ---------------------------------------------
export const getAllMovements = async (req, res) => {
  try {
    const movements = await StockMovement.find()
      .populate("product", "name")
      .populate("user", "name")
      .sort({ date: -1 });

    res.json(movements);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch stock movements" });
  }
};

// ---------------------------------------------
// GET USER MOVEMENTS (Users can only VIEW)
// ---------------------------------------------

export const getUserMovements = async (req, res) => {
  try {
    const movements = await StockMovement.find({
      user: req.user._id,       // ⭐ Ito ang tamang filter
    })
      .populate("product", "name")
      .sort({ date: -1 });

    res.json(movements);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch user stock movements" });
  }
};





/*export const getUserMovements = async (req, res) => {
  try {
    // ⭐ Find products owned by logged-in user
    const userProducts = await Product.find({ user: req.user._id }).select("_id");

    const productIds = userProducts.map((p) => p._id);

    // ⭐ Show only movements related to user's products
    const movements = await StockMovement.find({
      product: { $in: productIds },
    })
      .populate("product", "name")
      .sort({ createdAt: -1 });

    res.json(movements);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch stock movements" });
  }
};
*/



