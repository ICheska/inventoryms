import express from "express";
import multer from "multer";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  addStock,
  getUserProducts
} from "../controllers/productController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// =========================
// MULTER SETUP
// =========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// =========================
//        ROUTES  
// =========================

// USER → fetch only the products he created (owner)
router.get("/user", protect, getUserProducts);

// USER → Add stock to a product
// NOTE: Hindi kailangan admin, basta logged in
router.put("/:id/addStock", protect, addStock);

// ANY LOGGED-IN USER CAN VIEW PRODUCTS
router.get("/", protect, getProducts);
router.get("/:id", protect, getProductById);

// ADMIN ONLY ROUTES
router.post("/", protect, adminOnly, upload.single("image"), createProduct);
router.put("/:id", protect, adminOnly, upload.single("image"), updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
