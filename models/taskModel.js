const db = require("./db");

module.exports = {

    // Create a task
    createTask: async (userId, title, deadline, priority) => {
        const [result] = await db.query(
            "INSERT INTO tasks (user_id, title, deadline, priority) VALUES (?, ?, ?, ?)",
            [userId, title, deadline || null, priority || 'medium']
        );
        return result.insertId;
    },

    // Get all tasks for a user
    getTasksByUser: async (userId) => {
        const [rows] = await db.query(
            "SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC",
            [userId]
        );
        return rows;
    },

    // Get a single task
    getTaskById: async (taskId, userId) => {
        const [rows] = await db.query(
            "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
            [taskId, userId]
        );
        return rows[0];
    },

    // Create a subtask
    createSubtask: async (taskId, userId, description) => {
        await db.query(
            `
            INSERT INTO subtasks (task_id, description)
            SELECT ?, ?
            FROM tasks
            WHERE id = ? AND user_id = ?
            `,
            [taskId, description, taskId, userId]
        );
    },

    // Get all subtasks
    getSubtasks: async (taskId, userId) => {
        const [rows] = await db.query(
            `
            SELECT s.* 
            FROM subtasks s
            JOIN tasks t ON s.task_id = t.id
            WHERE s.task_id = ? AND t.user_id = ?
            `,
            [taskId, userId]
        );
        return rows;
    },

    updateTaskStatus: async (taskId, userId, status) => {
        await db.query(
            "UPDATE tasks SET status = ? WHERE id =? AND user_id = ?",
            [status, taskId, userId]
        );
    },

    deleteTask: async (taskId, userId) => {
        await db.query(
            "DELETE FROM tasks WHERE id =? AND user_id = ?",
            [taskId, userId]
        );
    },

    // Get task progress
    getTaskProgress: async (userId) => {
        const [rows] = await db.query(
            `
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
            FROM tasks
            WHERE user_id = ?
            `,
            [userId]           
        );

        return rows[0];
    }

};