import { addVoteDB, removeVoteDB, getVotesDB } from "../models/voteModel.js";

export const addVote = async (req, res) => {
  const userId = req.user.id;
  const { issueId } = req.params;

  try {
    const issue = await addVoteDB(userId, issueId);
    res.json(issue);
  } catch (err) {
    console.error("Add vote error:", err);
    res.status(400).json({ error: err.message });
  }
};

export const removeVote = async (req, res) => {
  const userId = req.user.id;
  const { issueId } = req.params;

  try {
    const issue = await removeVoteDB(userId, issueId);
    res.json(issue);
  } catch (err) {
    console.error("Remove vote error:", err);
    res.status(400).json({ error: err.message });
  }
};

export const getVotes = async (req, res) => {
  const { issueId } = req.params;

  try {
    const voters = await getVotesDB(issueId);
    res.json(voters);
  } catch (err) {
    console.error("Get votes error:", err);
    res.status(400).json({ error: err.message });
  }
};
