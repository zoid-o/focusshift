const express = require("express");
const router = express.Router();
const taskController = require("../controllers/taskController");
const requireAuth = require("../middleware/auth");

router.get("/", requireAuth, taskController.showTasks);
router.get("/new", requireAuth, taskController.showNewTask);
router.post("/", requireAuth, taskController.createTask);
router.get("/:id", requireAuth, taskController.showTaskDetail);
router.post("/subtasks", requireAuth, taskController.createSubtask);
router.post("/:id/complete", requireAuth, taskController.completeTask);
router.post("/:id/delete", requireAuth, taskController.deleteTask);
router.post("/:id/undo", requireAuth, taskController.undoTask);
router.post("/:taskId/subtasks/:subtaskId/complete", requireAuth, taskController.completeSubtask);
router.post("/:taskId/subtasks/:subtaskId/undo", requireAuth, taskController.undoSubtask);

module.exports = router;