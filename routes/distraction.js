const express = require("express");
const router = express.Router();
const controller = require("../controllers/distractionController");
const requireAuth = require("../middleware/auth");
const { body } = require("express-validator");

/**
 * Distraction Routes
 * Allows users to log distractions during a focus session
 */

router.post("/add", requireAuth, [
    body("content")
        .trim()
        .notEmpty()
        .withMessage("Distraction cannot be empty")
        .bail()
        .isLength({ max: 255 })
        .withMessage("Distraction must be 255 characters or fewer")
        .bail()
        .escape().trim()
], controller.addLog);

module.exports = router;