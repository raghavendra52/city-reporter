import express from "express";
import { getHeatmapData, getSummaryStats } from "../controllers/statsController.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Heatmap data - public for all users
router.get("/heatmap", getHeatmapData);

// Summary stats - admin only
router.get("/summary", authMiddleware, adminMiddleware, getSummaryStats);

export default router;
