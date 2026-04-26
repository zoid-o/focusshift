const db = require("./db");

// Handles all database operations for tasks and subtasks
module.exports = {

    // Create a task
    createTask: async (userId, title, deadline, priority) => {
        try {
            const [result] = await db.query(
                `INSERT INTO tasks (user_id, title, deadline, priority) 
                VALUES (?, ?, ?, ?)`,
                [userId, title, deadline ?? null, priority || 'medium']
            );
            return result.insertId;
        } catch (err) {
            err.message = "DB: Failed to create task due to " + err.message;
            throw err;
        }
    },

    // Get all tasks for a user
    getTasksByUser: async (userId) => {
        try {
            const [rows] = await db.query(
                `SELECT id, title, deadline, priority, status, created_at
                 FROM tasks
                 WHERE user_id = ?
                 ORDER BY created_at DESC`,
                [userId]
            );
            return rows;
        } catch (err) {
            err.message = "DB: Failed to fetch tasks due to " + err.message;
            throw err;
        }
    },

    // Get a single task by ID
    getTaskById: async (taskId, userId) => {
        try {
            const [rows] = await db.query(
                `SELECT id, title, deadline, priority, status, created_at
                 FROM tasks
                 WHERE id = ? AND user_id = ?`,
                [taskId, userId]
            );
            return rows[0];
        } catch (err) {
            err.message = "DB: Failed to fetch task due to " + err.message;
            throw err;
        }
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
        try {
            const [rows] = await db.query(
                `
                SELECT s.id, s.description, s.status, s.created_at
                FROM subtasks s
                JOIN tasks t ON s.task_id = t.id
                WHERE s.task_id = ? AND t.user_id = ?
                `,
                [taskId, userId]
            );
            return rows;
        } catch (err) {
            err.message = "DB: Failed to fetch subtask due to " + err.message;
            throw err;
        }
    },

    // Update task status (pending, in_progress, completed)
    updateTaskStatus: async (taskId, userId, status) => {
        try {
            await db.query(
                `UPDATE tasks
                SET status = ?
                WHERE id = ? AND user_id = ?`,
                [status, taskId, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to update task due to " + err.message;
            throw err;
        }    
    },

    // Delete a task
    deleteTask: async (taskId, userId) => {
        try {
            await db.query(
                `DELETE FROM tasks 
                WHERE id =? AND user_id = ?`,
                [taskId, userId]
            );
        } catch (err) {
            err.message = "DB: Failed to delete task due to " + err.message;
            throw err;
        }
    },

    // Get task progress
    getTaskProgress: async (userId) => {
        try {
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
        } catch (err) {
            err.message = "DB: Failed to fetch task progress due to " + err.message;
            throw err;
        }
    },

    // Get weekly progress
    getWeeklyProgress: async (userId) => {
        try {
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
        } catch (err) {
            err.message = "DB: Failed to fetch weekly progress due to " + err.message;
            throw err;
        }
    },

    // Calulate progress of a task based on sub tasks
    getTaskProgressBySubtasks: async (taskId, userId) => {
        try {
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
        } catch (err) {
            err.message = "DB: Failed to fetch subtask progress due to " + err.message;
            throw err;
        }
    },

    // Update subtasks status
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

    // Recalulate parent task status based on subtask completion
    recalculateTaskStatusFromSubtasks: async (taskId, userId) => {
        try {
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
            
            await db.query(
                `UPDATE tasks 
                SET status = ? 
                WHERE id = ? AND user_id = ?`,
                [newStatus, taskId, userId]
            );
            
            return { total, completed, newStatus}
        } catch (err) {
            err.message = "DB: Failed to recalulate task status due to " + err.message;
            throw err;
        }
    },
    
    // Get tasks with deadlines
    getCalendarTasks: async (userId) => {
        try {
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
        } catch (err) {
            err.message = "DB: Failed to fetch calendar tasks due to " + err.message;
            throw err;
        }
    }
};