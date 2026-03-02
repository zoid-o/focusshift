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
router.get("/", (req, res) => {
  // res.render("index");
  res.send("FocusShift Home Route Working");
});

// About page
router.get("/about", (req, res) => {
  res.render("about");
});


module.exports = router;