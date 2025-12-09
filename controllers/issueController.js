import { createIssueDB, getIssuesDB, updateIssueStatusDB } from "../models/issueModel.js";
import cloudinary from "../config/cloudinary.js";
/**
 * Create issue
 */
export const createIssue = async (req, res) => {
    const userId = req.user.id; // from JWT
    const { title, description, category, lat, lon, address } = req.body;
    const photo_urls = req.files ? req.files.map(file => file.path) : [];


    try {
        const issue = await createIssueDB(userId, {
            title,
            description,
            category,
            lat,
            lon,
            address,
            photo_urls
        });
        req.io.emit('new-issue', issue);
        res.json(issue);
    } catch (err) {
        console.error("Create issue error:", err);
        res.status(400).json({ error: err.message });
    }
};

/**
 * Get issues
 */
export const getIssues = async (req, res) => {
    const { category, status, radius, lat, lon, includeVoters, page = 1 } = req.query;
    const limit = 20; // fixed 20 items per page
    const offset = (page - 1) * limit;

    try {
        const issues = await getIssuesDB({
            category,
            status,
            radius,
            lat,
            lon,
            includeVoters: includeVoters === "true",
            limit,
            offset
        });
        res.json(issues);
    } catch (err) {
        console.error("Get issues error:", err);
        res.status(400).json({ error: err.message });
    }
};



export const updateIssueStatus = async (req, res) => {
    const userId = req.user.id;
    const userRole = req.user.role; // coming from JWT
    const { id } = req.params;
    const { status } = req.body;

    try {
        if (userRole !== "admin") {
            return res.status(403).json({ error: "Only admins can update issue status" });
        }

        const updated = await updateIssueStatusDB(id, status);
        res.json(updated);
    } catch (err) {
        console.error("Update issue status error:", err);
        res.status(400).json({ error: err.message });
    }
};
