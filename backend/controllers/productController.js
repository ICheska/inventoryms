import Product from "../models/productModel.js";
//<<<<<<< HEAD
import StockReceived from "../models/stockReceived.js";
import StockMovement from "../models/StockMovementModel.js";


//w
/*export const getUserProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ productName: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to load products" });
  }
};
*/
export const getUserProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user._id }).sort({ name: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to load products" });
  }
};


// Create product //o
export const createProduct = async (req, res) => {
  try {
    const newProduct = new Product({
      ...req.body,
      image: req.file ? req.file.filename : null,

      // ⭐ ADD THIS (product will belong to logged-in user)
      user: req.user._id,
    });

    const saved = await newProduct.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const getProducts = async (req, res) => {
  try {
    const products = await Product.find();

    // FIX: Ensure quantity is returned even if DB still uses "stock"
    const updatedProducts = products.map(p => ({
      ...p._doc,
      quantity: p.quantity ?? p.stock ?? 0,
    }));

    res.json({ products: updatedProducts });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/*export const getProducts = async (req, res) => {
  try {
    const products = await Product.find();

    const updatedProducts = products.map(p => ({
      ...p._doc,
      quantity: p.quantity ?? p.stock ?? 0,
      stock: p.stock ?? p.quantity ?? 0, // ensure stock always exists
    }));

    res.json(updatedProducts); // ✅ SEND ARRAY DIRECTLY
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};*/




// Get product by ID //o
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};




// Update product //o
export const updateProduct = async (req, res) => {
  try {
    const updatedData = { ...req.body };
    if (req.file) updatedData.image = req.file.filename;
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};




// Delete product //w
export const deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// GET STOCK HISTORY //w

// ADD STOCK (Used by AddStock.jsx)
export const addStock = async (req, res) => {
  console.log("📥 Add Stock Route Hit!", {
    body: req.body,
    params: req.params,
  });

  try {
    const qty = Number(req.body.quantity);
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (!qty || qty <= 0) {
      return res.status(400).json({ message: "Quantity must be positive" });
    }

    // 1️⃣ UPDATE PRODUCT STOCK
    product.stock += qty;
    await product.save();

    // 2️⃣ RECORD STOCK RECEIVED
    await StockReceived.create({
      product: req.params.id,
      quantity: qty,
      dateReceived: new Date(),
      notes: "Stock added through AddStock page",
      user: req.user._id,
    });

    // 3️⃣ RECORD STOCK MOVEMENT (IN)
    await StockMovement.create({
      product: product._id,
      quantity: qty,
      type: "IN",
      user: req.user._id,
      date: new Date(),
    });

    // 4️⃣ RETURN RESPONSE
    return res.status(200).json({
      message: "Stock updated successfully",
      newStock: product.stock,
    });

  } catch (error) {
    console.error("Add stock error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};




/*export const addStock = async (req, res) => {
  try {
    const qty = Number(req.body.quantity);

    // EXTRA OPTIONAL FIELDS (if you want)
    const supplier = req.body.supplier || "Unknown Supplier";
    const costPrice = req.body.costPrice || null;

    if (!qty || qty <= 0) {
      return res.status(400).json({ message: "Quantity must be positive" });
    }

    // Find product
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // ============================
    //   1️⃣ UPDATE PRODUCT STOCK
    // ============================
    product.stock += qty;
    await product.save();


    // ============================
    //   2️⃣ CREATE STOCK RECEIVED LOG
    // ============================
    await StockReceived.create({
      product: product._id,
      quantity: qty,
      supplier,
      costPrice,
      user: req.user._id,
    });


    // ============================
    //   3️⃣ CREATE STOCK MOVEMENT LOG (IN)
    // ============================
    await StockMovement.create({
      product: product._id,
      quantity: qty,
      type: "IN",
      user: req.user._id,
    });


    // ============================
    //   4️⃣ RETURN SUCCESS
    // ============================
    return res.status(200).json({
      message: "Stock updated successfully",
      newStock: product.stock,
    });

  } catch (error) {
    console.error("Add Stock ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};
*/

