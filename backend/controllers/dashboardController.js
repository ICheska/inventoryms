import Sale from "../models/SalesModel.js";
import Product from "../models/productModel.js";

export const userSummary = async (req, res) => {
  try {
    // 1. Get the ID of the logged-in user
    const userId = req.user._id;

    // 2. Define "Today's" Date Range (Start of day to End of day)
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // 3. Query Sales Database
    // Find sales created by THIS user, TODAY, that are NOT refunded
    const salesToday = await Sale.find({
      createdBy: userId,
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      refunded: false,
    });

    // 4. Calculate Totals
    const totalAmount = salesToday.reduce(
      (acc, curr) => acc + curr.totalAmount,
      0
    );
    const transactionCount = salesToday.length;

    // 5. Query Low Stock Products
    // Find products with stock <= 10
    const lowStockProducts = await Product.find({ stock: { $lte: 10 } })
      .select("name stock") // Only get name and stock fields to save bandwidth
      .limit(20); // Limit to 20 items to prevent overcrowding the dashboard

    // 6. Send Real Data to Frontend
    res.json({
      todaysSales: totalAmount,
      transactions: transactionCount,
      lowStock: lowStockProducts,
    });
  } catch (err) {
    console.error("User dashboard error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
