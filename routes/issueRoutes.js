import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { createIssue, getIssues, updateIssueStatus } from "../controllers/issueController.js";
import { upload } from "../middleware/imageupload.js"; // the multer instance

const router = express.Router();

// Create issue (citizen must be logged in)
router.post("/", authMiddleware, upload.array("photos", 3), createIssue);

// Get issues (anyone can view)
router.get("/", getIssues);

// Admin: update status
router.patch("/:id/status", authMiddleware, updateIssueStatus);

export default router;
