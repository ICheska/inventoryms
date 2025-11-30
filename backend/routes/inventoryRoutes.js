import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

import {
  StockInModel,
  StockOutModel,
  InventoryLogs,
  getSuppliers,
  getInventoryLogs,
  stockIn,
  stockOut
} from "../controllers/inventoryController.js";

const router = express.Router();

// Routes
router.post("/stock-in", protect, StockInModel);
router.post("/stock-out", protect, StockOutModel);
router.get("/logs", protect, InventoryLogs);
router.get("/logs", protect, adminOnly, getInventoryLogs);

router.get("/suppliers", protect, adminOnly, getSuppliers);
router.post("/stockin", protect, adminOnly, stockIn);
router.post("/stockout", protect, adminOnly, stockOut);
export default router;
