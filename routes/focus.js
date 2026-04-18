const express = require("express");
const router = express.Router();
const focusController = require("../controllers/focusController");
const requireAuth = require("../middleware/auth");

router.post("/start", requireAuth, focusController.startFocus);
router.post("/end", requireAuth, focusController.endFocus);

module.exports = router;