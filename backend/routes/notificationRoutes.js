const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

// Student and Placement Officer notification routes
router.get(
  "/",
  protect,
  authorizeRoles("student", "officer"),
  getNotifications
);

router.get(
  "/unread-count",
  protect,
  authorizeRoles("student", "officer"),
  getUnreadCount
);

router.put(
  "/:id/read",
  protect,
  authorizeRoles("student", "officer"),
  markAsRead
);

router.put(
  "/read-all",
  protect,
  authorizeRoles("student", "officer"),
  markAllAsRead
);

module.exports = router;