const express = require("express");
const router = express.Router();

const {
  getPlacementAnalytics,
} = require("../controllers/analyticsController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.get(
  "/",
  protect,
  authorizeRoles("officer"),
  getPlacementAnalytics
);

module.exports = router;