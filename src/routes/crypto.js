import express from "express";
import {
  getMarketData,
  getTicker24hr,
  getCurrentPrices,
  getExchangeInfo,
  getAvailableSymbols,
  getFavorites,
} from "../controllers/cryptoController.js";
import { protect, optionalAuth } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.get("/market/:symbol", getMarketData);
router.get("/ticker", getTicker24hr);
router.post("/prices", getCurrentPrices);
router.get("/exchange-info", getExchangeInfo);
router.get("/symbols", getAvailableSymbols);

// Protected routes
router.get("/favorites", protect, getFavorites);

export default router;
