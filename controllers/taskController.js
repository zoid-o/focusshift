const taskModel = require("../models/taskModel")
const distractionModel = require("../models/distractionModel")

module.exports = {

    // Get /tasks
    showTasks: async (req, res, next) => {
        try {
            const tasks = await taskModel.getTasksByUser(req.session.userId);
            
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
            next(err);
        }
    },

    // GET /tasks/new
    showNewTask: (req, res) => {
        res.render("new-task");
    },

    // POST /tasks
    createTask: async (req, res, next) => {
        try {
            const { title, deadline, priority } = req.body;

            if (!title || title.trim() === "") {
                return res.redirect(`${res.basePath}/tasks/new`)
            }

            const today = new Date().toISOString().split("T")[0];

            if (deadline && deadline < today) {
                return res.redirect(`${res.basePath}/tasks/new`) 
            }

            const taskId = await taskModel.createTask(
                req.session.userId,
                title,
                deadline,
                priority
            );

            res.redirect(`${res.basePath}/tasks/${taskId}`)
        } catch (err) {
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
                return res.status(404).send("Task not found");
            }

            const subtasks = await taskModel.getSubtasks(
                req.params.id,
                req.session.userId
            );

            res.render("task-detail", { task, subtasks });
        } catch (err) {
            next(err);
        }
    },

    // POST /subtasks
    createSubtask: async (req, res, next) => {
        try {
            const { task_id, description } = req.body;

            if (!description || description.trim() === "") {
                return res.redirect(`${res.basePath}/tasks/${task_id}`);
            }

            await taskModel.createSubtask(
                task_id,
                req.session.userId, 
                description
            );

            res.redirect(`${res.basePath}/tasks/${task_id}`);
        } catch (err) {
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
            res.redirect(`${res.basePath}/tasks`)
        } catch (err) {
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
            res.redirect(`${res.basePath}/tasks`)
        } catch (err) {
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
            res.redirect(`${res.basePath}/tasks`)
        } catch (err) {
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

            await taskModel.recalculateTaskStatusFromSubtasks(
                taskId,
                req.session.userId
            );

            res.redirect(`${res.basePath}/tasks/${taskId}`)
        } catch (err) {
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

            res.redirect(`${res.basePath}/tasks/${taskId}`)
        } catch (err) {
            next(err);
        }
    }
};