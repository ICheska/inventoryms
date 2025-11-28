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

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// =========================
//        CORRECT ROUTES  
// =========================

// USER: Fetch only their products
router.get("/user", protect, getUserProducts);

// USER: Add stock (employee allowed)
router.put("/:id/addStock", protect, addStock);

// Anyone logged in can view products
router.get("/", protect, getProducts);
router.get("/:id", protect, getProductById);

// ADMIN ONLY
router.post("/", protect, adminOnly, upload.single("image"), createProduct);
router.put("/:id", protect, adminOnly, upload.single("image"), updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
