const db = require("./db");

module.exports = {

    // Save completed focus session
    createSession: async (userId, taskId, duration) => {
        await db.query(
            `INSERT INTO focus_sessions 
            (user_id, task_id, duration_minutes, completed_at)
            VALUES (?, ?, ?, NOW())`,
            [userId, taskId || null, duration]
        );
  },

  getSessionsByUser: async (userId) => {
    const [rows] = await db.query(
      "SELECT * FROM focus_sessions WHERE user_id = ? ORDER BY completed_at DESC",
      [userId]
    );
    return rows;
  }
  
};