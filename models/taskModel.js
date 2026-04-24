const db = require("./db");

module.exports = {

    // Create a task
    createTask: async (userId, title, deadline, priority) => {
        try {
            const [result] = await db.query(
                "INSERT INTO tasks (user_id, title, deadline, priority) VALUES (?, ?, ?, ?)",
                [userId, title, deadline || null, priority || 'medium']
            );
            return result.insertId;
        } catch (err) {
            err.message = "DB: Failed to create task due to " + err.message;
            throw err;
        }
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
        try {
            await db.query(
                `
                INSERT INTO subtasks (task_id, description)
                SELECT ?, ?
                FROM tasks
                WHERE id = ? AND user_id = ?
                `,
                [taskId, description, taskId, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to create subtask due to " + err.message;
            throw err;
        }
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
        try {
            await db.query(
                "UPDATE tasks SET status = ? WHERE id =? AND user_id = ?",
                [status, taskId, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to update task due to " + err.message;
            throw err;
        }    
    },

    deleteTask: async (taskId, userId) => {
        try {
            await db.query(
                "DELETE FROM tasks WHERE id =? AND user_id = ?",
                [taskId, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to delete task due to " + err.message;
            throw err;
        }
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
    },

    getWeeklyProgress: async (userId) => {
        const [rows] = await db.query(
            `
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
            FROM tasks
            WHERE user_id = ?
            AND YEARWEEK(created_at, 1) = YEARWEEK(CURDATE(), 1)
            `,
            [userId]           
        );

        return rows[0];
    },

    getTaskProgressBySubtasks: async (taskId, userId) => {
        const [rows] = await db.query(
            `
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN s.status = 'completed' THEN 1 ELSE 0 END) AS completed
            FROM subtasks s
            JOIN tasks t ON s.task_id = t.id
            WHERE s.task_id = ? AND t.user_id =?
            `,
            [taskId, userId]           
        );

        return rows[0];
    },

    updateSubtaskStatus: async (subtaskId, taskId, userId, status) => {
        try {
            await db.query(
                `
                UPDATE subtasks s
                JOIN tasks t ON s.task_id = t.id
                SET s.status = ?
                WHERE s.id = ? AND s.task_id = ? AND t.user_id =?
                `,
                [status, subtaskId, taskId, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to update subtask status due to " + err.message;
            throw err;
        }
    },

    recalculateTaskStatusFromSubtasks: async (taskId, userId) => {
        const [rows] = await db.query(
            `
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN s.status = 'completed' THEN 1 ELSE 0 END) AS completed
            FROM subtasks s
            JOIN tasks t ON s.task_id = t.id
            WHERE s.task_id = ? AND t.user_id =?
            `,
            [taskId, userId]           
        ); 

        const total = rows[0].total || 0;
        const completed = rows[0].completed || 0;

        let newStatus = "pending";

        if (total > 0 && completed === total ) {
            newStatus = "completed";
        } else if (completed > 0) {
            newStatus = "in_progress";
        }
        try { 
            await db.query(
                "UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?",
                [newStatus, taskId, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to recalulate task status due to " + err.message;
            throw err;
        }

        return { total, completed, newStatus}
    },
    
    getCalendarTasks: async (userId) => {
        const [rows] = await db.query(
            `
            SELECT id, title, deadline, priority, status
            FROM tasks
            WHERE user_id =?
                AND deadline IS NOT NULL
            ORDER BY deadline ASC
            `,
            [userId]
        );

        return rows;
    }
};