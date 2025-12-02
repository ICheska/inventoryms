import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

// Import ONLY the functions that actually exist in the new controller
import {
  stockIn,
  stockOut,
  getInventoryLogs,
  getSuppliers,
} from "../controllers/inventoryController.js";

const router = express.Router();

// ==========================================
// STOCK ROUTES
// ==========================================

// 1. Stock In (Add items)
// Inalis ko ang 'adminOnly' para makapag-stock in din ang User/Cashier
router.post("/stockin", protect, stockIn);

// 2. Stock Out (Remove items/Damage/Adjustment)
// Ito ay usually Admin lang, pero pwede mong tanggalin ang adminOnly kung kailangan ng User
router.post("/stockout", protect, adminOnly, stockOut);

// ==========================================
// DATA ROUTES
// ==========================================

// 3. Get Inventory Logs (History)
router.get("/logs", protect, getInventoryLogs);

// 4. Get Suppliers (Para sa Dropdown ng Stock In)
// Inalis ko ang 'adminOnly' para makita ng User ang suppliers sa dropdown
router.get("/suppliers", protect, getSuppliers);

export default router;
