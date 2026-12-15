
const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  getReadinessScore,
} = require("../controllers/readinessController");

const router = express.Router();

// GET placement readiness score
router.get("/", protect, getReadinessScore);

module.exports = router;
