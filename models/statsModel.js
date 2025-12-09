import pool from "../db.js";

// Heatmap data: return lat/lon for all issues
export async function fetchHeatmapData() {
  const result = await pool.query(`
    SELECT id, ST_X(location::geometry) AS lon, ST_Y(location::geometry) AS lat
    FROM issues
    WHERE location IS NOT NULL
  `);
  return result.rows; // [{id, lon, lat}, ...]
}

// Summary stats: counts grouped by category and status
export async function fetchSummaryStats() {
  const categoryCounts = await pool.query(`
    SELECT category, COUNT(*) AS count
    FROM issues
    GROUP BY category
  `);

  const statusCounts = await pool.query(`
    SELECT status, COUNT(*) AS count
    FROM issues
    GROUP BY status
  `);

  return {
    categories: categoryCounts.rows, // [{category, count}, ...]
    statuses: statusCounts.rows       // [{status, count}, ...]
  };
}
