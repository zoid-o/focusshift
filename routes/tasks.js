const express = require("express");
const router = express.Router();
const taskController = require("../controllers/taskController");
const requireAuth = require("../middleware/auth");
const { body } = require("express-validator");
const { param } = require("express-validator");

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
        .if(value => value && value.trim() !== "")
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
        .exists()
        .withMessage("Priority is required")
        .bail()
        .trim()
        .toLowerCase()
        .isIn(["low", "medium", "high"])
        .withMessage("Invalid priority")
], taskController.createTask);

router.get("/:id", requireAuth, [
    param("id").isInt().withMessage("Invalid task ID")
],taskController.showTaskDetail);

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

router.post("/:id/complete", requireAuth, [
    body("id").isInt()
], taskController.completeTask);

router.post("/:id/delete", requireAuth, [
    body("id").isInt()
], taskController.deleteTask);

router.post("/:id/undo", requireAuth, [
    body("id").isInt()
], taskController.undoTask);

router.post("/:taskId/subtasks/:subtaskId/complete", requireAuth, [
    body("taskId").isInt(),
    body("subtaskId").isInt()
], taskController.completeSubtask);

router.post("/:taskId/subtasks/:subtaskId/undo", requireAuth, [
    body("taskId").isInt(),
    body("subtaskId").isInt()
], taskController.undoSubtask);

module.exports = router;