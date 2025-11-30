import Product from "../models/productModel.js";
import StockIn from "../models/stockin.js";
import StockOut from "../models/stockout.js";
import InventoryLog from "../models/inventorylog.js";
import StockMovement from "../models/StockMovementModel.js";

// -----------------------------
// STOCK IN
// -----------------------------
export const StockInModel = async (req, res) => {
  try {
    const { productId, supplier, quantity, costPrice } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const beforeQty = product.stock;
    const afterQty = beforeQty + quantity;

    product.stock = afterQty;
    await product.save();

    await StockIn.create({
      product: productId,
      supplier,
      quantity,
      costPrice,
      performedBy: req.user._id,
    });

    await InventoryLog.create({
      product: productId,
      type: "IN",
      qtyChanged: quantity,
      beforeQty,
      afterQty,
      performedBy: req.user._id,
    });

    res.json({ message: "Stock In successful" });
  } catch (err) {
    res.status(500).json({ message: "Stock In failed", error: err.message });
  }
};

// -----------------------------
// STOCK OUT
// -----------------------------
export const StockOutModel = async (req, res) => {
  try {
    const { productId, quantity, type, reason } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (quantity > product.stock) {
      return res.status(400).json({ message: "Not enough stock available" });
    }

    const beforeQty = product.stock;
    const afterQty = beforeQty - quantity;

    product.stock = afterQty;
    await product.save();

    await StockOut.create({
      product: productId,
      quantity,
      type,
      reason,
      performedBy: req.user._id,
    });

    await InventoryLog.create({
      product: productId,
      type: "OUT",
      qtyChanged: quantity,
      beforeQty,
      afterQty,
      performedBy: req.user._id,
    });

    res.json({ message: "Stock Out successful" });
  } catch (err) {
    res.status(500).json({ message: "Stock Out failed", error: err.message });
  }
};

// -----------------------------
// INVENTORY LOGS
// -----------------------------
export const InventoryLogs = async (req, res) => {
  try {
    const logs = await InventoryLog.find()
      .populate("product", "name")
      .populate("performedBy", "name")
      .sort({ createdAt: -1 });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Failed to load logs" });
  }
};


// ADMIN: Stock In
export const stockIn = async (req, res) => {
  try {
    const { product: productId, quantity, supplier: supplierId, notes = "", invoiceNumber = "", date } = req.body;
    const qty = Number(quantity);
    if (!productId || !qty || qty <= 0) return res.status(400).json({ message: "Invalid product or quantity" });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // update stock
    product.stock = (product.stock || 0) + qty;
    await product.save();

    // optional: record StockReceived (if you use this model elsewhere)
    await StockReceived.create({
      product: product._id,
      quantity: qty,
      supplier: supplierId || null,
      dateReceived: date || new Date(),
      notes,
      user: req.user?._id
    });

    // create stock movement
    const movement = await StockMovement.create({
      product: product._id,
      supplier: supplierId || null,
      type: "IN",
      quantity: qty,
      notes,
      invoiceNumber,
      date: date || new Date(),
      user: req.user?._id
    });

    return res.status(201).json({ message: "Stock added", movement });
  } catch (err) {
    console.error("stockIn error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// ADMIN: Stock Out
export const stockOut = async (req, res) => {
  try {
    const { product: productId, quantity, releasedTo = "", purpose = "", date } = req.body;
    const qty = Number(quantity);
    if (!productId || !qty || qty <= 0) return res.status(400).json({ message: "Invalid product or quantity" });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if ((product.stock || 0) < qty) {
      return res.status(400).json({ message: `Not enough stock. Available: ${product.stock}` });
    }

    // deduct
    product.stock -= qty;
    await product.save();

    // create movement record
    const movement = await StockMovement.create({
      product: product._id,
      type: "OUT",
      quantity: qty,
      notes: purpose,
      invoiceNumber: "", // optional
      date: date || new Date(),
      user: req.user?._id,
      supplier: null,
      // optionally add releasedTo in notes or a new field if you want
    });

    return res.status(201).json({ message: "Stock removed", movement });
  } catch (err) {
    console.error("stockOut error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// GET: inventory logs (admin: returns all, user: maybe filter to user's products)
export const getInventoryLogs = async (req, res) => {
  try {
    // Optionally filter by user or product query param
    const query = {};
    // e.g. ?type=IN or OUT
    if (req.query.type) query.type = req.query.type.toUpperCase();
    if (req.query.product) query.product = req.query.product;

    // If you want users to see only their own movements: 
    // if (req.user.role === 'User') query.user = req.user._id;

    const logs = await StockMovement.find(query)
      .populate("product", "name")
      .populate("supplier", "name")
      .populate("user", "name email")
      .sort({ date: -1 });

    return res.json(logs);
  } catch (err) {
    console.error("getInventoryLogs error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// GET suppliers list (for dropdown)
export const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 });
    return res.json(suppliers);
  } catch (err) {
    console.error("getSuppliers error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

