import Product from "../models/productModel.js";
import StockMovement from "../models/StockMovementModel.js";
import Supplier from "../models/SupplierModel.js";

// ------------------------------------------------------------------
// STOCK IN (Add Stock + Update Cost)
// ------------------------------------------------------------------
export const stockIn = async (req, res) => {
  try {
    const {
      product: productId,
      quantity,
      cost, // <--- NEW: Accept cost from frontend
      supplier: supplierId,
      notes = "",
      invoiceNumber = "",
      date,
    } = req.body;

    const qty = Number(quantity);

    // 1. Validation
    if (!productId)
      return res.status(400).json({ message: "Product is required." });
    if (!qty || qty <= 0)
      return res.status(400).json({ message: "Valid quantity is required." });

    // 2. Find Product
    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ message: "Product not found." });

    // 3. Update Product Stock & Cost
    const oldStock = product.stock || 0;
    product.stock = oldStock + qty;

    // Update Cost if provided (Important for profit calculation)
    if (cost && Number(cost) > 0) {
      product.cost = Number(cost);
    }

    await product.save();

    // 4. Create Movement Log (History)
    const movement = await StockMovement.create({
      product: product._id,
      type: "IN",
      quantity: qty,
      supplier: supplierId || null,
      invoiceNumber,
      notes,
      date: date || new Date(),
      user: req.user ? req.user._id : null, // Who performed the action
      balanceAfter: product.stock, // Optional: Useful for tracking history
    });

    return res.status(201).json({
      success: true,
      message: `Successfully added ${qty} items to ${product.name}`,
      currentStock: product.stock,
      movement,
    });
  } catch (err) {
    console.error("Stock In Error:", err);
    return res
      .status(500)
      .json({ message: "Server error processing Stock In." });
  }
};

// ------------------------------------------------------------------
// STOCK OUT (Remove/Reduce Stock)
// ------------------------------------------------------------------
export const stockOut = async (req, res) => {
  try {
    const {
      product: productId,
      quantity,
      notes = "",
      reason = "Manual Adjustment", // e.g., "Damaged", "Expired", "Correction"
      date,
    } = req.body;

    const qty = Number(quantity);

    // 1. Validation
    if (!productId)
      return res.status(400).json({ message: "Product is required." });
    if (!qty || qty <= 0)
      return res.status(400).json({ message: "Valid quantity is required." });

    // 2. Find Product
    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ message: "Product not found." });

    // 3. Check Stock Availability
    const currentStock = product.stock || 0;
    if (currentStock < qty) {
      return res
        .status(400)
        .json({ message: `Not enough stock. Available: ${currentStock}` });
    }

    // 4. Deduct Stock
    product.stock = currentStock - qty;
    await product.save();

    // 5. Create Movement Log
    const movement = await StockMovement.create({
      product: product._id,
      type: "OUT",
      quantity: qty,
      notes: `${reason} - ${notes}`, // Combine reason and notes
      date: date || new Date(),
      user: req.user ? req.user._id : null,
      balanceAfter: product.stock,
    });

    return res.status(201).json({
      success: true,
      message: `Successfully removed ${qty} items from ${product.name}`,
      currentStock: product.stock,
      movement,
    });
  } catch (err) {
    console.error("Stock Out Error:", err);
    return res
      .status(500)
      .json({ message: "Server error processing Stock Out." });
  }
};

// ------------------------------------------------------------------
// GET INVENTORY LOGS (Stock Movements)
// ------------------------------------------------------------------
export const getInventoryLogs = async (req, res) => {
  try {
    // Query Filters
    const query = {};
    if (req.query.type) query.type = req.query.type.toUpperCase(); // Filter by IN/OUT
    if (req.query.product) query.product = req.query.product; // Filter by Product ID

    // Fetch logs sorted by newest first
    const logs = await StockMovement.find(query)
      .populate("product", "name code") // Add product details
      .populate("supplier", "name") // Add supplier name
      .populate("user", "name email") // Add user info
      .sort({ date: -1 });

    return res.json(logs);
  } catch (err) {
    console.error("Get Logs Error:", err);
    return res.status(500).json({ message: "Failed to fetch inventory logs." });
  }
};

// ------------------------------------------------------------------
// GET SUPPLIERS (Helper for Dropdowns)
// ------------------------------------------------------------------
export const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 });
    return res.json(suppliers);
  } catch (err) {
    console.error("Get Suppliers Error:", err);
    return res.status(500).json({ message: "Failed to load suppliers." });
  }
};
