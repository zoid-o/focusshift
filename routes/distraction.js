const express = require("express");
const router = express.Router();
const controller = require("../controllers/distractionController");
const requireAuth = require("../middleware/auth");
const { check } = require("express-validator");

router.post("/add", requireAuth, [
    check("content")
        .trim()
        .notEmpty()
        .withMessage("Distration cannot be empty")
        .bail()
        .isLength({ max: 255 })
        .withMessage("Distraction must be 255 characters or fewer")
], controller.addLog);

module.exports = router;