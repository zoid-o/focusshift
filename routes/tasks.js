const express = require("express");
const router = express.Router();
const taskController = require("../controllers/taskController");
const requireAuth = require("../middleware/auth");
const { body, param } = require("express-validator");

/**
 * Task Routes
 * Handles:
 * - Task CRUD
 * - Subtasks
 * - Status updates
 */

// Tasks
router.get("/", requireAuth, taskController.showTasks);
router.get("/new", requireAuth, taskController.showNewTask);

router.post("/", requireAuth,[
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Task title is required")
        .bail()
        .isLength({ max: 100})
        .withMessage("Task title must be 100 characters or fewer.")
        .escape(),
    body("deadline")
        .optional({ checkFalsy: true})
        .isISO8601({ strict: true })
        .withMessage("Invalid date/time")
        .bail()
        .custom(value => {
            const inputDate = new Date(value)
            const now = new Date();

            if (inputDate < now) {
                throw new Error("Deadline cannot be in the past");
            }
            return true;
        }),
    body("priority")
        .trim()
        .notEmpty()
        .withMessage("Priority is required")
        .bail()
        .toLowerCase()
        .isIn(["low", "medium", "high"])
        .withMessage("Invalid priority")
], taskController.createTask);

// Task Detail
router.get("/:id", requireAuth, [
    param("id").isInt().withMessage("Invalid task ID")
],taskController.showTaskDetail);


// Subtasks
router.post("/subtasks", requireAuth, [
    body("task_id")
        .notEmpty()
        .withMessage("Task ID is required")
        .bail()
        .isInt()
        .withMessage("Invalid task ID")
        .toInt(),
    body("description")
        .trim()
        .notEmpty()
        .withMessage("Step description is required")
        .bail()
        .isLength({ max: 255})
        .withMessage("Step description must be 255 characters or fewer")
        .escape()
], taskController.createSubtask);

// Task Status
router.post("/:id/complete", requireAuth, [
    param("id").isInt()
], taskController.completeTask);

router.post("/:id/delete", requireAuth, [
    param("id").isInt()
], taskController.deleteTask);

router.post("/:id/undo", requireAuth, [
    param("id").isInt()
], taskController.undoTask);

// Subtask Status
router.post("/:taskId/subtasks/:subtaskId/complete", requireAuth, [
    param("taskId").isInt(),
    param("subtaskId").isInt()
], taskController.completeSubtask);

router.post("/:taskId/subtasks/:subtaskId/undo", requireAuth, [
    param("taskId").isInt(),
    param("subtaskId").isInt()
], taskController.undoSubtask);

module.exports = router;