const express = require("express");
const router = express.Router();
const db = require("../models/db");
const taskModel = require("../models/taskModel");
const focusModel = require("../models/focusModel");
const requireAuth = require("../middleware/auth");

/**
 * Main Routes
 * Handles dashboard, calendar
 */


// ----------------------------------
// System status / DB check
// ----------------------------------
router.get("/status", async (req, res, next) => {
  try {
    // Simple DB query to verify connection is working
    const [rows] = await db.query("SELECT 1 + 1 AS result");
    res.json({ status: "ok", db: rows[0].result });
  } catch (err) {
    err.status = 500;
    err.publicMessage = "Database connection failed.";
    next(err);
  }
});

// ----------------------------------
// Public Pages
// ----------------------------------
router.get("/", (req, res) => {
  res.redirect(`${res.basePath}/dashboard`);
});

// Landing page
router.get("/dashboard", async (req, res, next) => {
  try {
    // Guest View
    if (!req.session.userId) {
      return res.render("dashboard", { 
        tasks: [], 
        sessions: [], 
        guest: true,
        totalTasks: 0,
        completeTask: 0,
        progressPercent: 0,
        weeklyTotal: 0,
        weeklyCompleted: 0,
        weeklyPercent: 0
      });
    }

    const userId = req.session.userId;

    // Fetch data
    const tasks = await taskModel.getTasksByUser(userId);
    const sessions = await focusModel.getSessionsByUser(userId);
    const progressData = await taskModel.getTaskProgress(userId);
    const weeklyData = await taskModel.getWeeklyProgress(userId);

    // Calculate totals
    const totalTasks = progressData.total || 0;
    const completeTask = progressData.completed || 0;

    // Overall completion %
    const progressPercent = totalTasks
      ? Math.round((completeTask / totalTasks) * 100)
      : 0;

    // Weekly stats
    const weeklyTotal = weeklyData.total || 0;
    const weeklyCompleted = weeklyData.completed || 0;

    const weeklyPercent = weeklyTotal
      ? Math.round((weeklyCompleted / weeklyTotal) * 100)
      : 0;
    
    // Render dashboard
    res.render("dashboard", { 
      tasks, 
      sessions, 
      guest: false,
      totalTasks,
      completeTask,
      progressPercent,
      weeklyTotal,
      weeklyCompleted,
      weeklyPercent
    });
  } catch (err) {
    err.status = 500;
    err.publicMessage = "Failed to load dashboard data."
    next(err);
  }
});

// Calendar Route
router.get("/calendar", requireAuth, async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const calendarTasks = await taskModel.getCalendarTasks(userId);

    const groupedTasks = {};

    calendarTasks.forEach(task => {
      const dateKey = task.deadline.toISOString().split("T")[0];

      if (!groupedTasks[dateKey]) {
        groupedTasks[dateKey] = [];
      }

      groupedTasks[dateKey].push(task);
    });

    res.render("calendar", { groupedTasks });

  } catch (err) {
    err.status = 500;
    err.publicMessage = "Failed to load calendar."
    next(err);
  }
});

module.exports = router;