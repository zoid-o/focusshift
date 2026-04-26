const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");
const requireAuth = require("../middleware/auth");
const { body } = require("express-validator");

/**
 * Profile Routes
 * Handles:
 * - Viewing profile
 * - Editing account details
 * - Changing password
 */

// View Profile
router.get("/profile", requireAuth, profileController.showProfile);

// Edit Profile
router.get("/profile/edit", requireAuth, profileController.showEditProfile);

router.post("/profile/edit", requireAuth, [
    body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is required.")
        .bail()
        .isLength({ min: 6, max: 32})
        .withMessage("Username must be between 6 and 32 characters.")
        .bail()
        .not()
        .matches(/\s/)
        .withMessage("Username must not contain spaces.")
        .escape(),
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required.")
        .bail()
        .isEmail()
        .withMessage("Please enter a valid email address.")
        .normalizeEmail()
], profileController.updateProfile);

// Change password
router.get("/profile/password", requireAuth, profileController.showChangePassword);

router.post("/profile/password", requireAuth, [
    body("current_password")
        .trim()
        .notEmpty()
        .withMessage("Current password required"),

    body("new_password")
        .trim()
        .notEmpty()
        .withMessage("New password is required")
        .bail()
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters long")
        .bail()
        .matches(/[0-9]/)
        .withMessage("Password must contain at least one number"),
    body("confirm_password")
        .trim()
        .notEmpty()
        .withMessage("Please confirm your password")
        .bail()
        .custom((value, { req }) => value === req.body.new_password)
        .withMessage("Passwords do not match")
], profileController.changePassword);

module.exports = router;