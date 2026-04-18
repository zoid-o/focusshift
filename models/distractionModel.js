const db = require("./db");

module.exports = {

    createLog: async (userId, taskId, content) => {
        await db.query(
            `INSERT INTO distraction_logs (user_id, task_id, content)
            VALUES (?, ?, ?)`,
            [userId, taskId || null, content]
        );
    },

    getLogsByUser: async (userId, since = null) => {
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
    }
};