const db = require("./db");

module.exports = {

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

    getLogsByUser: async (userId, since = null) => {
        try {
            let query = `
                SELECT * FROM distraction_logs
                WHERE user_id = ?
            `;

            let params = [userId];

            if (since) {
                query += " AND created_at >= FROM_UNIXTIME(?)";
                params.push(Math.floor(since / 1000));
            }

            query += " ORDER BY created_at DESC"

            const [rows] = await db.query(query, params);
            return rows;

        } catch (err) {
            err.message = "DB: Failed to create distraction log due to " + err.message;
            throw err;
        }
    }
};