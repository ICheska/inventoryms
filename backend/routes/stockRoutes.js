import express from "express";
import {
  createStockMovement,
  getAllMovements,
  getUserMovements,
} from "../controllers/stockController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";




const router = express.Router();

// Admin: create stock movement
router.post("/", protect, adminOnly, createStockMovement);

// Admin: view all movements
router.get("/", protect, adminOnly, getAllMovements);

// User: view-only
router.get("/user-movements", protect, getUserMovements);

export default router;
