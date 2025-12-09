import pool from "../db.js";

/**
 * Insert new issue or add vote if duplicate nearby
 */
export async function createIssueDB(userId, data) {
    const { title, description, category, lat, lon, address, photo_urls } = data;

    // 1. Check if similar issue exists nearby (same category, within 50m)
    const check = await pool.query(
        `SELECT id FROM issues
     WHERE category = $1
     AND ST_DWithin(location, ST_SetSRID(ST_MakePoint($2,$3),4326), 50)
     ORDER BY created_at DESC
     LIMIT 1`,
        [category, lon, lat]
    );

    if (check.rows.length > 0) {
        const issueId = check.rows[0].id;

        // 2. Check if this user already voted on that issue
        const existingVote = await pool.query(
            `SELECT id FROM issues_votes WHERE issue_id = $1 AND user_id = $2`,
            [issueId, userId]
        );

        if (existingVote.rows.length > 0) {
            throw new Error("You have already reported/voted for this issue.");
        }

        // 3. Add vote record
        await pool.query(
            `INSERT INTO issues_votes (issue_id, user_id) VALUES ($1, $2)`,
            [issueId, userId]
        );

        // 4. Return the existing issue with updated vote count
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
            message: "Similar issue exists. Your vote has been recorded.",
            ...updated.rows[0]
        };
    }

    // 5. Otherwise create new issue
    const result = await pool.query(
        `INSERT INTO issues 
      (user_id, title, description, category, location, address, photo_urls) 
     VALUES 
      ($1, $2, $3, $4, ST_SetSRID(ST_MakePoint($5, $6), 4326), $7, $8)
     RETURNING id, title, description, category, status,
               ST_Y(location::geometry) AS lat,
               ST_X(location::geometry) AS lon,
               address, photo_urls, created_at, updated_at`,
        [userId, title, description, category, lon, lat, address, photo_urls]
    );

    const newIssue = result.rows[0];

    // 6. Add initial vote from reporter
    await pool.query(
        `INSERT INTO issues_votes (issue_id, user_id) VALUES ($1, $2)`,
        [newIssue.id, userId]
    );

    // 7. Return issue with live vote count
    const withVotes = await pool.query(
        `SELECT i.id, i.title, i.description, i.category, i.status,
            ST_Y(i.location::geometry) AS lat,
            ST_X(i.location::geometry) AS lon,
            i.address, i.photo_urls, i.created_at, i.updated_at,
            COUNT(v.id) AS votes
     FROM issues i
     LEFT JOIN issues_votes v ON i.id = v.issue_id
     WHERE i.id = $1
     GROUP BY i.id`,
        [newIssue.id]
    );

    return {
        message: "New issue created successfully",
        ...withVotes.rows[0]
    };
}


/**
 * Fetch issues (with optional filters)
 */
export async function getIssuesDB(filters) {
    const { category, status, radius, lat, lon, includeVoters, limit = 20, offset = 0 } = filters;

    let query = `
      SELECT i.id, i.title, i.description, i.category, i.status,
             ST_Y(i.location::geometry) AS lat,
             ST_X(i.location::geometry) AS lon,
             i.address, i.photo_urls, i.created_at,
             COUNT(v.id) AS votes
      FROM issues i
      LEFT JOIN issues_votes v ON i.id = v.issue_id
      WHERE 1=1
    `;
    const values = [];
    let index = 1;

    if (category) {
        query += ` AND i.category = $${index++}`;
        values.push(category);
    }

    if (status) {
        query += ` AND i.status = $${index++}`;
        values.push(status);
    }

    if (radius && lat && lon) {
        query += ` AND ST_DWithin(i.location, ST_SetSRID(ST_MakePoint($${index++}, $${index++}), 4326), $${index++})`;
        values.push(lon, lat, radius);
    }

    query += ` GROUP BY i.id ORDER BY i.created_at DESC LIMIT $${index++} OFFSET $${index++}`;
    values.push(limit, offset);

    const result = await pool.query(query, values);

    // If includeVoters = true, fetch voters for each issue
    if (includeVoters) {
        for (const issue of result.rows) {
            const voters = await pool.query(
                `SELECT u.id, u.name, u.email, v.created_at AS voted_at
           FROM issues_votes v
           JOIN users u ON v.user_id = u.id
           WHERE v.issue_id = $1
           ORDER BY v.created_at ASC`,
                [issue.id]
            );
            issue.voters = voters.rows;
        }
    }

    return result.rows;
}



export async function updateIssueStatusDB(issueId, status) {
    const validStatuses = ["open", "in_progress", "resolved"];
    if (!validStatuses.includes(status)) {
        throw new Error("Invalid status value");
    }

    const result = await pool.query(
        `UPDATE issues 
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, title, category, status, updated_at`,
        [status, issueId]
    );

    if (result.rows.length === 0) {
        throw new Error("Issue not found");
    }

    return {
        message: "Issue status updated successfully",
        ...result.rows[0]
    };
}
