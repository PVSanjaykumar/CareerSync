const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const upload = require("../middleware/certificateUpload");

const {
  uploadCertificate,
  getCertificates,
  viewCertificate,
  downloadCertificate,
  deleteCertificate,
} = require("../controllers/certificateController");

// All routes are accessible only to authenticated students
router.use(protect, authorizeRoles("student"));

// Upload certificate
router.post("/", upload.single("certificate"), uploadCertificate);

// Get all certificates
router.get("/", getCertificates);

// View certificate
router.get("/:id/view", viewCertificate);

// Download certificate
router.get("/:id/download", downloadCertificate);

// Delete certificate
router.delete("/:id", deleteCertificate);

module.exports = router;