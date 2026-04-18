const express = require("express");
const router = express.Router();
const controller = require("../controllers/distractionController");
const requireAuth = require("../middleware/auth");

router.post("/add", requireAuth, controller.addLog);

module.exports = router;