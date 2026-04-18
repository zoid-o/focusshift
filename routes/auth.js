const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { check } = require('express-validator');

// Register
router.get("/register", authController.showRegister);

router.post("/register", [
    check("username").notEmpty(),
    check("email").isEmail(),
    check("password").isLength({ min: 8 })
], authController.registerUser);

// Login

router.get("/login", authController.showLogin);

router.post("/login", [
    check("username").notEmpty(),
    check("password").notEmpty()
], authController.loginUser);

// Logout
router.get("/logout", authController.logout);

module.exports = router;