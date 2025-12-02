import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

// Import LAHAT ng functions mula sa Controller
import {
  createSale,
  getSales,
  getSalesHistory,
  getUserSales,
  getSalesStats,
  getDailySalesSummary, // Added: Para sa charts (optional pero good practice)
  requestRefund, // Added: User Request
  processRefund, // Added: Admin Process
  refundSale, // Added: Legacy support para di mag-crash ang lumang buttons
} from "../controllers/salesController.js";

const router = express.Router();

// --- 1. SALES TRANSACTIONS ---
router.post("/", protect, createSale); // Create Sale
router.get("/", protect, adminOnly, getSales); // Admin: Get All List
router.get("/history", protect, adminOnly, getSalesHistory); // Admin: History Table
router.get("/my-sales", protect, getUserSales); // User: My Sales History

// --- 2. STATISTICS & CHARTS ---
router.get("/stats", protect, adminOnly, getSalesStats);
router.get("/daily", protect, adminOnly, getDailySalesSummary);

// --- 3. REFUND WORKFLOW (NEW) ---

// User Request (Cashier clicks Refund -> Status: "Pending")
router.put("/request-refund/:id", protect, requestRefund);

// Admin Process (Admin clicks Approve/Reject -> Stock returned)
router.put("/process-refund/:id", protect, adminOnly, processRefund);

// --- 4. LEGACY REFUND (OLD) ---
// Ito yung lumang route. I-keep muna natin para kung may lumang code
// na tumatawag dito, hindi magka-crash (404) ang app mo.
router.put("/refund/:id", protect, adminOnly, refundSale);

export default router;
