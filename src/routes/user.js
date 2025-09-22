import express from "express";
import {
  getProfile,
  updateProfile,
  addFavorite,
  removeFavorite,
  addPortfolioEntry,
  getPortfolio,
  deletePortfolioEntry,
} from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { validateProfileUpdate } from "../utils/validation.js";

const router = express.Router();

// All user routes are protected
router.use(protect);

// Profile routes
router.get("/profile", getProfile);
router.put("/profile", validateProfileUpdate, updateProfile);

// Favorites routes
router.post("/favorites/:symbol", addFavorite);
router.delete("/favorites/:symbol", removeFavorite);

// Portfolio routes
router.get("/portfolio", getPortfolio);
router.post("/portfolio", addPortfolioEntry);
router.delete("/portfolio/:entryId", deletePortfolioEntry);

export default router;
