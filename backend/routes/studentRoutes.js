
const express = require("express");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const path = require("path");
const fs = require("fs");
const uploadResume = require("../middleware/resumeUpload");

const router = express.Router();

// GET LOGGED-IN STUDENT PROFILE
router.get("/profile", protect, async (req, res) => {
  try {
    const student = await User.findById(req.user.id).select("-password");

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.status(200).json({ student });
  } catch (error) {
    console.error("Profile fetch error:", error);

    res.status(500).json({
      message: "Server error while fetching profile",
    });
  }
});

// UPDATE LOGGED-IN STUDENT PROFILE
router.put("/profile", protect, async (req, res) => {
  try {
    const {
      name,
      collegeId,
      branch,
      year,
      cgpa,
      backlogs,
      skills,
      projects,
      internships,
      certifications,
      github,
      linkedin,
    } = req.body;

    const student = await User.findById(req.user.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    // Validate academic information
    if (cgpa === "" || cgpa === null || cgpa === undefined) {
      return res.status(400).json({
        message: "Please enter your CGPA",
      });
    }

    if (Number(cgpa) < 0 || Number(cgpa) > 10 || !Number.isFinite(Number(cgpa))) {
      return res.status(400).json({
        message: "CGPA must be between 0 and 10",
      });
    }

    if (Number(backlogs) < 0 || !Number.isFinite(Number(backlogs))) {
      return res.status(400).json({
        message: "Please enter a valid backlog count",
      });
    }

    // Update profile fields
    student.name = name;
    student.collegeId = collegeId;
    student.branch = branch;
    student.year = year;
    student.cgpa = Number(cgpa);
    student.backlogs = Number(backlogs);

    student.skills = Array.isArray(skills) ? skills : [];
    student.projects = Array.isArray(projects) ? projects : [];
    student.internships = Array.isArray(internships) ? internships : [];
    student.certifications = Array.isArray(certifications)
      ? certifications
      : [];

    student.github = github || "";
    student.linkedin = linkedin || "";

    const updatedStudent = await student.save();

    const safeStudent = updatedStudent.toObject();
    delete safeStudent.password;

    res.status(200).json({
      message: "Profile updated successfully",
      student: safeStudent,
    });
  } catch (error) {
    console.error("Profile update error:", error);

    res.status(500).json({
      message: "Server error while updating profile",
    });
  }
});

// ==========================================
// UPLOAD / REPLACE STUDENT RESUME
// ==========================================

router.post("/resume", protect, (req, res) => {
  uploadResume.single("resume")(req, res, async (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message,
      });
    }

    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select a PDF resume.",
        });
      }

      const student = await User.findById(req.user.id);

      if (!student) {
        fs.unlinkSync(req.file.path);

        return res.status(404).json({
          message: "Student not found.",
        });
      }

      // Delete previous resume if it exists
      if (student.resume) {
        const oldPath = path.join(
          __dirname,
          "..",
          student.resume
        );

        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      student.resume = `uploads/resumes/${req.file.filename}`;

      await student.save();

      res.status(200).json({
        message: "Resume uploaded successfully.",
        resume: student.resume,
      });
    } catch (error) {
      console.error("Resume upload error:", error);

      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(500).json({
        message: "Server error while uploading resume.",
      });
    }
  });
});

// ==========================================
// DELETE STUDENT RESUME
// ==========================================

router.delete("/resume", protect, async (req, res) => {
  try {
    const student = await User.findById(req.user.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (student.resume) {
      const resumePath = path.join(
        __dirname,
        "..",
        student.resume
      );

      if (fs.existsSync(resumePath)) {
        fs.unlinkSync(resumePath);
      }

      student.resume = "";
      await student.save();
    }

    res.status(200).json({
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error("Resume deletion error:", error);

    res.status(500).json({
      message: "Server error while deleting resume.",
    });
  }
});



module.exports = router;
