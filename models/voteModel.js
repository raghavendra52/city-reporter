import pool from "../db.js";

export async function addVoteDB(userId, issueId) {
    // Check if user already voted
    const existing = await pool.query(
        `SELECT id FROM issues_votes WHERE issue_id = $1 AND user_id = $2`,
        [issueId, userId]
    );

    if (existing.rows.length > 0) {
        throw new Error("You have already voted for this issue.");
    }

    // Insert new vote
    await pool.query(
        `INSERT INTO issues_votes (issue_id, user_id) VALUES ($1, $2)`,
        [issueId, userId]
    );

    // Return issue with updated vote count
    const updated = await pool.query(
        `SELECT i.id, i.title, i.description, i.category, i.status,
            ST_Y(i.location::geometry) AS lat,
            ST_X(i.location::geometry) AS lon,
            i.address, i.photo_urls, i.created_at, i.updated_at,
            COUNT(v.id) AS votes
     FROM issues i
     LEFT JOIN issues_votes v ON i.id = v.issue_id
     WHERE i.id = $1
     GROUP BY i.id`,
        [issueId]
    );

    return {
        message: "Vote added successfully",
        ...updated.rows[0]
    };
}

export async function removeVoteDB(userId, issueId) {
    // Delete the vote
    const result = await pool.query(
        `DELETE FROM issues_votes WHERE issue_id = $1 AND user_id = $2 RETURNING id`,
        [issueId, userId]
    );

    if (result.rows.length === 0) {
        throw new Error("You have not voted on this issue.");
    }

    // Return updated issue
    const updated = await pool.query(
        `SELECT i.id, i.title, i.description, i.category, i.status,
            ST_Y(i.location::geometry) AS lat,
            ST_X(i.location::geometry) AS lon,
            i.address, i.photo_urls, i.created_at, i.updated_at,
            COUNT(v.id) AS votes
     FROM issues i
     LEFT JOIN issues_votes v ON i.id = v.issue_id
     WHERE i.id = $1
     GROUP BY i.id`,
        [issueId]
    );

    return {
        message: "Vote removed successfully",
        ...updated.rows[0]
    };
}

export async function getVotesDB(issueId) {
    const result = await pool.query(
        `SELECT u.id, u.name, u.email, v.created_at AS voted_at
       FROM issues_votes v
       JOIN users u ON v.user_id = u.id
       WHERE v.issue_id = $1
       ORDER BY v.created_at ASC`,
        [issueId]
    );

    return {
        issueId,
        votes: result.rows.length,
        voters: result.rows
    };
}
