const express = require("express");
const fs = require("fs");
const path = require("path");

const Resume = require("../models/Resume");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const uploadResume = require("../middleware/resumeUpload");
const Application = require("../models/Application");

const router = express.Router();

// GET ALL RESUMES OF LOGGED-IN STUDENT
router.get("/", protect, async (req, res) => {
  try {
    const resumes = await Resume.find({
      student: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({ resumes });
  } catch (error) {
    console.error("Resume fetch error:", error);
    res.status(500).json({ message: "Unable to fetch resumes." });
  }
});

// UPLOAD A NEW RESUME VERSION
router.post("/", protect, (req, res) => {
  uploadResume.single("resume")(req, res, async (error) => {
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select a PDF resume.",
        });
      }

      const { title, targetRole } = req.body;

      if (!title?.trim() || !targetRole?.trim()) {
        fs.unlinkSync(req.file.path);

        return res.status(400).json({
          message: "Resume title and target role are required.",
        });
      }

      const student = await User.findById(req.user.id);

      if (!student) {
        fs.unlinkSync(req.file.path);

        return res.status(404).json({
          message: "Student not found.",
        });
      }

      const existingCount = await Resume.countDocuments({
        student: req.user.id,
      });

      // First resume in the library becomes the default
      const isDefault = existingCount === 0;

      const resume = await Resume.create({
        student: req.user.id,
        title: title.trim(),
        targetRole: targetRole.trim(),
        filePath: `uploads/resumes/${req.file.filename}`,
        originalName: req.file.originalname,
        isDefault,
      });

      // Keep the existing User.resume field synchronized
      if (isDefault) {
        student.resume = resume.filePath;
        await student.save();
      }

      res.status(201).json({
        message: "Resume uploaded successfully.",
        resume,
      });
    } catch (error) {
      console.error("Resume upload error:", error);

      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(500).json({
        message: "Unable to upload resume.",
      });
    }
  });
});

// DOWNLOAD A RESUME
router.get("/:id/download", protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      student: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found.",
      });
    }

    const filePath = path.join(__dirname, "..", resume.filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "Resume file not found.",
      });
    }

    res.download(filePath, resume.originalName);
  } catch (error) {
    console.error("Resume download error:", error);
    res.status(500).json({
      message: "Unable to download resume.",
    });
  }
});

// SET A RESUME AS DEFAULT
router.put("/:id/default", protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      student: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found.",
      });
    }

    await Resume.updateMany(
      { student: req.user.id },
      { $set: { isDefault: false } },
    );

    resume.isDefault = true;
    await resume.save();

    await User.findByIdAndUpdate(req.user.id, {
      resume: resume.filePath,
    });

    res.status(200).json({
      message: "Default resume updated successfully.",
      resume,
    });
  } catch (error) {
    console.error("Default resume error:", error);
    res.status(500).json({
      message: "Unable to set default resume.",
    });
  }
});

// DELETE A RESUME VERSION
router.delete("/:id", protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      student: req.user.id,
    });

    const existingApplication = await Application.findOne({
      resume: resume._id,
    });

    if (existingApplication) {
      return res.status(400).json({
        message:
          "This resume has been submitted with an application and cannot be deleted.",
      });
    }

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found.",
      });
    }

    const wasDefault = resume.isDefault;
    const filePath = path.join(__dirname, "..", resume.filePath);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Resume.deleteOne({ _id: resume._id });

    if (wasDefault) {
      const nextResume = await Resume.findOne({
        student: req.user.id,
      }).sort({ createdAt: -1 });

      if (nextResume) {
        nextResume.isDefault = true;
        await nextResume.save();

        await User.findByIdAndUpdate(req.user.id, {
          resume: nextResume.filePath,
        });
      } else {
        await User.findByIdAndUpdate(req.user.id, {
          resume: "",
        });
      }
    }

    res.status(200).json({
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error("Resume deletion error:", error);
    res.status(500).json({
      message: "Unable to delete resume.",
    });
  }
});

module.exports = router;
