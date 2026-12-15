const express = require("express");
const router = express.Router();

const {
  createDrive,
  getAllDrives,
  getApprovedDrives,
  approveDrive,
  rejectDrive,
  deleteDrive,
} = require("../controllers/driveController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Recruiter: Create a placement drive
router.post("/", protect, authorizeRoles("recruiter"), createDrive);

// Student: View approved drives
router.get("/approved", protect, authorizeRoles("student"), getApprovedDrives);

// Placement Officer: View all drives
// Recruiter and Placement Officer: View placement drives
router.get("/", protect, authorizeRoles("recruiter", "officer"), getAllDrives);

// Placement Officer: Approve a placement drive
router.put("/:id/approve", protect, authorizeRoles("officer"), approveDrive);

// Placement Officer: Reject a placement drive
router.put("/:id/reject", protect, authorizeRoles("officer"), rejectDrive);

// Placement Officer: Permanently delete a placement drive
router.delete("/:id", protect, authorizeRoles("officer"), deleteDrive);

module.exports = router;
