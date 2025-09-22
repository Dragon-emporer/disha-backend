import express from "express";
import {
  register,
  login,
  getMe,
  logout,
  updatePassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import {
  validateRegister,
  validateLogin,
  validatePasswordUpdate,
} from "../utils/validation.js";

const router = express.Router();

// Public routes
router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);

// Protected routes
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);
router.put("/password", protect, validatePasswordUpdate, updatePassword);

export default router;
