const express = require("express");
const router = express.Router();
const db = require("../models/db");

// ----------------------------------
// System status / DB check
// ----------------------------------
router.get("/status", async (req, res, next) => {
  try {
    const [rows] = await db.query("SELECT 1 + 1 AS result");
    res.send("DB connected! Result: " + rows[0].result);
  } catch (err) {
    err.status = 500;
    err.publicMessage = "Database connection failed.";
    next(err);
  }
});

// ----------------------------------
// Public Pages
// ----------------------------------

// Landing page
router.get("/dashboard", async (req, res, next) => {
  try {

    if (!req.session.userId) {
      return res.render("dashboard", {tasks: [], sessions: [], guest: true})
    }

    const taskModel = require("../models/taskModel");
    const focusModel = require("../models/focusModel")

    const userId = req.session.userId;

    const tasks = await taskModel.getTasksByUser(userId);
    const sessions = await focusModel.getSessionsByUser(userId);

    res.render("dashboard", { tasks, sessions, guest: false });
  } catch (err) {
    next(err);
  }
});

// About page
router.get("/about", (req, res) => {
  res.render("about");
});


module.exports = router;