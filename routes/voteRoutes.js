import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { addVote, removeVote, getVotes } from "../controllers/voteController.js";

const router = express.Router();

// Add a vote
router.post("/:issueId", authMiddleware, addVote);

// Remove a vote
router.delete("/:issueId", authMiddleware, removeVote);

// Get all voters for an issue
router.get("/:issueId", getVotes);

export default router;
