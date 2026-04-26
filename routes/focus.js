const express = require("express");
const router = express.Router();
const focusController = require("../controllers/focusController");
const requireAuth = require("../middleware/auth");
const { body } = require("express-validator");

/**
 * Focus Routes
 * Handles focus session lifecycle:
 * - Start session (focus / pomodoro / quick)
 * - Pause / resume session
 * - End session and save results
 */

// Start Focus Session
router.post("/start", requireAuth, [
    body("mode")
        .isIn(["focus", "pomodoro", "quick"])
        .withMessage("Invalid focus mode"),
    body("task_id")
        .optional({ checkFalsy: true })
        .isInt()
        .withMessage("Invalid task ID")
], focusController.startFocus);

// End Focus Session
router.post("/end", requireAuth, focusController.endFocus);

// Pause / Resume
router.post("/pause", requireAuth, focusController.pauseFocus);
router.post("/resume", requireAuth, focusController.resumeFocus);

module.exports = router;