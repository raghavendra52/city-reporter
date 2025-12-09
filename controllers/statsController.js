import { fetchHeatmapData, fetchSummaryStats } from "../models/statsModel.js";

export const getHeatmapData = async (req, res) => {
  try {
    const data = await fetchHeatmapData();
    res.json(data);
  } catch (err) {
    console.error("Heatmap stats error:", err);
    res.status(500).json({ error: "Failed to fetch heatmap data" });
  }
};

export const getSummaryStats = async (req, res) => {
  try {
    const stats = await fetchSummaryStats();
    res.json(stats);
  } catch (err) {
    console.error("Summary stats error:", err);
    res.status(500).json({ error: "Failed to fetch summary stats" });
  }
};
