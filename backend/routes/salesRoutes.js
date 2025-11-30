import express from "express";
import {
  createSale,
  getSalesHistory,
  getSales, 
  refundSale,
  getSalesStats,
  getUserSales
} from "../controllers/salesController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// CREATE SALE (Admin + User)
router.post("/", protect, createSale);

// ADMIN: Get all sales (full list)
router.get("/", protect, adminOnly, getSales);

// ADMIN: Sales History
router.get("/history", protect, adminOnly, getSalesHistory);

// USER: Their own sales only
router.get("/my-sales", protect, getUserSales);

// Refund sale (Admin only)
router.post("/:id/refund", protect, adminOnly, refundSale);

// Stats (Admin)
router.get("/stats", protect, adminOnly, getSalesStats);



export default router;
