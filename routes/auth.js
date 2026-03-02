const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { check } = require('express-validator');

router.get("/login", (req, res) => {
    res.send("Login route working");
});

router.get("/register", (req, res) => {
    res.send("Register route working");
});


module.exports = router;