const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { body } = require('express-validator');

/**
 * Auth Routes
 * Handles user registration, login and logout
 */

// Register
router.get("/register", authController.showRegister);
router.post("/register", [
    body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is required.")
        .bail()
        .isLength({ min: 6, max: 32})
        .withMessage("Username must be between 6 and 32 characters.")
        .bail()
        .not().matches(/\s/)
        .withMessage("Username must not contain spaces."),
    body("email")
        .notEmpty()
        .withMessage("Email is required.")
        .bail()
        .isEmail()
        .withMessage("Please enter a valid email address.")
        .normalizeEmail(),
    body("password")
        .notEmpty()
        .withMessage("Password is required.")
        .bail()
        .isLength({ min: 8 })
        .withMessage("Password must be a least 8 characters long.")
        .bail()
        .matches(/[0-9]/)
        .withMessage("Password must contain at least one number."),
], authController.registerUser);

// Login
router.get("/login", authController.showLogin);
router.post("/login", [
    body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is required."),
    body("password")
        .notEmpty()
        .withMessage("Password is required."),
], authController.loginUser);

// Logout
router.get("/logout", authController.logout);

module.exports = router;