const taskModel = require("../models/taskModel")
const distractionModel = require("../models/distractionModel")
const { validationResult } = require("express-validator");

// Handles all task-related operations including CRUD, subtasks, and progress tracking.

module.exports = {

    // GET /tasks
    showTasks: async (req, res, next) => {
        try {
            // Safety Check to make sure user is logged in
            if (!req.session.userId) {
                req.session.errorMessage = "Please login first.";
                return res.redirect(`${res.basePath}/login`);
            }

            const tasks = await taskModel.getTasksByUser(req.session.userId);
            
            // Calulate progress per task based on subtask
            for (let task of tasks) {
                const progress = await taskModel.getTaskProgressBySubtasks(
                    task.id,
                    req.session.userId
                );

                const total = progress.total || 0;
                const completed = progress.completed || 0;

                task.progress = total
                    ? Math.round((completed / total) * 100)
                    : 0;
            }

            let logs = [];

            // Only fetch distraction logs if a focus session is active
            if (req.session.focusStart) {
                logs = await distractionModel.getLogsByUser(
                    req.session.userId,
                    req.session.focusStart
                );
            }
            
            res.render("tasks", { 
                tasks,  
                focusTask: req.session.focusTask,
                logs 
            });

        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to load tasks.";
            next(err);
        }
    },

    // GET /tasks/new
    showNewTask: (req, res) => {
        res.render("new-task", { 
            errors: [],
            old: {}
        });
    },

    // POST /tasks
    createTask: async (req, res, next) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render("new-task", {
                errors: errors.array(),
                old: req.body
            });
        }
        
        try {
            let { title, deadline, priority } = req.body;

            // Validation
            if (!title || title.trim() === "") {
                return res.render("new-task", {
                    errors: [{ msg: "Task title is required." }],
                    old: req.body
                });
            }

            title = title.trim();

            // Datetime comparison
            const now = new Date();
            if (deadline && new Date(deadline).getTime() < Date.now()) {
                return res.render("new-task", {
                    errors: [{ msg: "Deadline cannot be in the past." }],
                    old: req.body
                });
            }

            const taskId = await taskModel.createTask(
                req.session.userId,
                title,
                deadline || null,
                priority
            );

            req.session.successMessage = "Task created successfully.";

            res.redirect(`${res.basePath}/tasks/${taskId}`)
        } catch (err) {
            err.status = 500
            err.publicMessage = "Failed to create task."
            next(err);
        }
    },

    // GET /tasks/:id
    showTaskDetail: async (req, res, next) => {
        try {
            const task = await taskModel.getTaskById(
                req.params.id,
                req.session.userId
            );

            if (!task) {
                const err = new Error("Task not found");
                err.status = 404;
                err.publicMessage = "Task not found.";
                return next(err);
            }

            const subtasks = await taskModel.getSubtasks(
                req.params.id,
                req.session.userId
            );

            res.render("task-detail", { 
                task, 
                subtasks,  
                errors: [],
                old: {} 
            });
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to load task.";
            next(err);
        }
    },

    // POST /subtasks
    createSubtask: async (req, res, next) => {
        const errors = validationResult(req);
        const { task_id, description } = req.body;

        try {
            const task = await taskModel.getTaskById(task_id, req.session.userId);

            if (!task) {
                const err = new Error("Task not found");
                err.status = 404;
                err.publicMessage = "Task not found";
                return next(err);
            }

            const subtasks = await taskModel.getSubtasks(task_id, req.session.userId);

            if (!description || description.trim() === "") {
                return res.render("task-detail", { 
                    task, 
                    subtasks, 
                    errors: [{ msg: "Subtask cannot be empty." }],
                    old: req.body
                });
            }
            
            if (!errors.isEmpty()) {
                return res.render("task-detail", { 
                    task, 
                    subtasks, 
                    errors: errors.array(),
                    old: req.body
                });
            }

            await taskModel.createSubtask(
                task_id,
                req.session.userId, 
                description.trim()
            );

            req.session.successMessage = "Subtask added."

            res.redirect(`${res.basePath}/tasks/${task_id}`);
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to create subtask.";
            next(err);
        }
    },

    // POST /task/:id/complete
    completeTask: async (req, res, next) => {
        try {
            await taskModel.updateTaskStatus(
                req.params.id,
                req.session.userId,
                "completed"
            );

            req.session.successMessage = "Task completed."

            res.redirect(`${res.basePath}/tasks`)
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to complete task.";
            next(err);
        }
    },

    // POST /task/:id/delete
    deleteTask: async (req, res, next) => {
        try {
            await taskModel.deleteTask(
                req.params.id,
                req.session.userId
            );

            req.session.successMessage = "Task deleted."

            res.redirect(`${res.basePath}/tasks`)
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to delete task.";
            next(err);
        }
    },

    // POST /task/:id/undo
    undoTask: async (req, res, next) => {
        try {
            await taskModel.updateTaskStatus(
                req.params.id,
                req.session.userId,
                "pending"
            );

            req.session.successMessage = "Task marked as pending."

            res.redirect(`${res.basePath}/tasks`)
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to update task.";
            next(err);
        }
    },

    // POST /tasks/:taskId/subtask/:subtaskId/complete
    completeSubtask: async (req, res, next) => {
        try {
            const { taskId, subtaskId } = req.params

            await taskModel.updateSubtaskStatus(
                subtaskId,
                taskId,
                req.session.userId,
                "completed"
            );

            // Recalculate parent task status after subtask update
            await taskModel.recalculateTaskStatusFromSubtasks(
                taskId,
                req.session.userId
            );

            req.session.successMessage = "Subtask completed."

            res.redirect(`${res.basePath}/tasks/${taskId}`)
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to complete subtask.";
            next(err);
        }
    },

    // POST /tasks/:taskId/subtask/:subtaskId/undo
    undoSubtask: async (req, res, next) => {
        try {
            const { taskId, subtaskId } = req.params

            await taskModel.updateSubtaskStatus(
                subtaskId,
                taskId,
                req.session.userId,
                "pending"
            );

            await taskModel.recalculateTaskStatusFromSubtasks(
                taskId,
                req.session.userId
            );

            req.session.successMessage = "Subtask marked as pending.";

            res.redirect(`${res.basePath}/tasks/${taskId}`)
        } catch (err) {
            err.status = 500;
            err.publicMessage = "Failed to update subtask.";
            next(err);
        }
    }
};