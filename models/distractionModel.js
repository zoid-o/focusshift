const db = require("./db");

// Handles all database operations related to distraction logs
module.exports = {

    // Create a new distraction log entry
    createLog: async (userId, taskId, content) => {
        try {
            await db.query(
                `INSERT INTO distraction_logs (user_id, task_id, content)
                VALUES (?, ?, ?)`,
                [userId, taskId || null, content]
            );
        } catch (err) {
            err.message = "DB: Failed to create distraction log due to " + err.message;
            throw err;
        }
    },

    // Get logs of a user, optionally filtered by time
    getLogsByUser: async (userId, since = null) => {
        try {
            let query = `
                SELECT id, user_id, task_id, content, created_at 
                FROM distraction_logs
                WHERE user_id = ?
            `;

            const params = [userId];

            // If a timestamp is provided, only return logs after that time
            // 'since' comes from session (Date.now), so convert to MySQL datetime
            if (since) {
                query += " AND created_at >= FROM_UNIXTIME(?)";
                params.push(Math.floor(since / 1000));
            }

            // Order newest first
            query += " ORDER BY created_at DESC"

            const [rows] = await db.query(query, params);
            return rows;

        } catch (err) {
            err.message = "DB: Failed to fetch distraction log due to " + err.message;
            throw err;
        }
    }
};