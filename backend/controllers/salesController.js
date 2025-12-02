import Sale from "../models/SalesModel.js";
import Product from "../models/productModel.js";

// --------------------------------------------------
// 1. CREATE SALE (With Profit & Stock Deduction)
// --------------------------------------------------
export const createSale = async (req, res) => {
  try {
    const { items, totalAmount } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    let totalProfit = 0;
    let finalItems = [];

    for (const item of items) {
      const productId = item._id || item.productId;
      const sellingPrice = Number(item.priceOverride || item.price || 0);
      const qty = Number(item.quantity);

      const product = await Product.findById(productId);

      if (!product) {
        return res
          .status(404)
          .json({ message: `Product not found: ${item.name}` });
      }

      if (product.stock < qty) {
        return res.status(400).json({
          message: `Not enough stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      // Calculate Profit
      const cost = Number(product.cost || 0);
      totalProfit += (sellingPrice - cost) * qty;

      // Deduct Stock
      product.stock -= qty;
      await product.save();

      finalItems.push({
        productId: product._id,
        name: product.name,
        company: product.company || "N/A",
        price: sellingPrice,
        cost: cost,
        quantity: qty,
        total: sellingPrice * qty,
      });
    }

    const sale = await Sale.create({
      items: finalItems,
      totalAmount: Number(totalAmount),
      totalProfit: Number(totalProfit),
      refunded: false,
      refundStatus: "None", // Default
      createdBy: req.user._id,
      createdAt: new Date(),
    });

    res.status(201).json(sale);
  } catch (error) {
    console.error("Error creating sale:", error);
    res.status(500).json({ message: "Server error processing sale." });
  }
};

// --------------------------------------------------
// 2. GET ALL SALES
// --------------------------------------------------
export const getSales = async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching sales." });
  }
};

// --------------------------------------------------
// 3. GET SALES HISTORY
// --------------------------------------------------
export const getSalesHistory = async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, sales });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sales history" });
  }
};

// --------------------------------------------------
// 4. GET USER SALES
// --------------------------------------------------
export const getUserSales = async (req, res) => {
  try {
    const sales = await Sale.find({ createdBy: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, sales });
  } catch (error) {
    res.status(500).json({ message: "Failed to load user sales" });
  }
};

// --------------------------------------------------
// 5. DAILY SALES SUMMARY
// --------------------------------------------------
export const getDailySalesSummary = async (req, res) => {
  try {
    const summary = await Sale.aggregate([
      { $match: { refunded: false } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          totalSales: { $sum: "$totalAmount" },
          totalProfit: { $sum: "$totalProfit" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(
      summary.map((s) => ({
        date: s._id,
        sales: s.totalSales,
        profit: s.totalProfit,
      }))
    );
  } catch (error) {
    console.error("Daily summary error:", error);
    res.status(500).json({ message: "Server error loading charts." });
  }
};

// --------------------------------------------------
// 6. SALES STATS (Totals)
// --------------------------------------------------
export const getSalesStats = async (req, res) => {
  try {
    const stats = await Sale.aggregate([
      { $match: { refunded: false } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalProfit: { $sum: "$totalProfit" },
          totalSales: { $sum: 1 },
        },
      },
    ]);

    res.json(stats[0] || { totalRevenue: 0, totalProfit: 0, totalSales: 0 });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ message: "Server error loading stats." });
  }
};

// ==================================================
// REFUND WORKFLOW (NEW)
// ==================================================

// 7. REQUEST REFUND (User/Cashier Action)
// Sets status to "Pending", does NOT return stock yet.
export const requestRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const sale = await Sale.findById(id);

    if (!sale) return res.status(404).json({ message: "Sale not found" });

    if (sale.refunded)
      return res.status(400).json({ message: "Transaction already refunded." });
    if (sale.refundStatus === "Pending")
      return res
        .status(400)
        .json({ message: "Refund request is already pending." });
    if (sale.refundStatus === "Rejected")
      return res
        .status(400)
        .json({ message: "Refund request was previously rejected." });

    sale.refundStatus = "Pending";
    await sale.save();

    res.json({ success: true, message: "Refund request sent to Admin." });
  } catch (error) {
    console.error("Request Refund Error:", error);
    res.status(500).json({ message: "Server error requesting refund" });
  }
};

// 8. PROCESS REFUND (Admin Action)
// If Approved: Returns stock, marks refunded.
// If Rejected: Just updates status.
export const processRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'approve' or 'reject'

    const sale = await Sale.findById(id);
    if (!sale) return res.status(404).json({ message: "Sale not found" });

    // REJECT
    if (action === "reject") {
      sale.refundStatus = "Rejected";
      await sale.save();
      return res.json({ success: true, message: "Refund request rejected." });
    }

    // APPROVE
    if (action === "approve") {
      if (sale.refunded)
        return res.status(400).json({ message: "Already refunded" });

      // Restore Stock
      for (const item of sale.items) {
        const productId = item.productId || item._id;
        await Product.findByIdAndUpdate(productId, {
          $inc: { stock: item.quantity },
        });
      }

      sale.refunded = true;
      sale.refundStatus = "Approved";
      await sale.save();

      return res.json({
        success: true,
        message: "Refund approved & stock restored.",
      });
    }

    res.status(400).json({ message: "Invalid action" });
  } catch (error) {
    console.error("Process Refund Error:", error);
    res.status(500).json({ message: "Server error processing refund" });
  }
};

// Deprecated (Optional: Keep for backward compatibility if needed)
export const refundSale = async (req, res) => {
  res.status(400).json({ message: "Please use request/process refund flow." });
};
