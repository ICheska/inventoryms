import express from "express";
import { loginUser } from "../controllers/userController.js";
import { getUsers, deleteUser, getProfile, updateProfile } from "../controllers/userController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", loginUser);

// Admin only
router.get("/", protect, adminOnly, getUsers);
router.delete("/:id", protect, adminOnly, deleteUser);

//profile
router.get("/profile", protect, getProfile);
router.post("/login", loginUser);
/*router.post("/login", loginAdmin);*/
router.put("/profile", protect, updateProfile);

export default router;
