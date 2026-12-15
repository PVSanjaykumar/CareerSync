const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const express = require("express");
const Resume = require("../models/Resume");
const Application = require("../models/Application");
const User = require("../models/User");
const PlacementDrive = require("../models/PlacementDrive");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const Notification = require("../models/Notification");

const {
  sendTechnicalRoundEmail,
  sendApplicationStatusEmail,
} = require("../services/emailService");

const router = express.Router();

// ======================================================
// STUDENT - APPLY FOR A DRIVE
// ======================================================

router.post("/apply", protect, async (req, res) => {
  try {
    const { driveId, skillMatchPercentage, resumeId } = req.body;

    // Validate drive ID
    if (!driveId || !mongoose.Types.ObjectId.isValid(driveId)) {
      return res.status(400).json({
        message: "A valid placement drive ID is required.",
      });
    }

    // Find the placement drive
    const drive = await PlacementDrive.findById(driveId);

    if (!drive) {
      return res.status(404).json({
        message: "Placement drive not found.",
      });
    }
    // Recruiters can access only their own placement drives
    if (
      req.user.role === "recruiter" &&
      drive.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You are not authorized to view applicants for this drive.",
      });
    }

    // Only approved drives can receive applications
    if (drive.status !== "Approved") {
      return res.status(400).json({
        message: "This placement drive is not approved.",
      });
    }

    // Check duplicate application for this exact drive
    const existingApplication = await Application.findOne({
      student: req.user.id,
      drive: drive._id,
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied for this drive.",
      });
    }

    // Verify that the selected resume belongs to the logged-in student
    if (!resumeId || !mongoose.Types.ObjectId.isValid(resumeId)) {
      return res.status(400).json({
        message: "Please select a valid resume before applying.",
      });
    }

    const selectedResume = await Resume.findOne({
      _id: resumeId,
      student: req.user.id,
    });

    if (!selectedResume) {
      return res.status(404).json({
        message: "Selected resume was not found in your resume library.",
      });
    }

    // Create application using actual drive details
    const application = await Application.create({
      student: req.user.id,
      drive: drive._id,
      companyName: drive.companyName,
      jobRole: drive.jobRole,
      salary: drive.salary,
      driveDate: drive.driveDate,
      driveLocation: drive.driveLocation,
      workLocation: drive.workLocation,
      skillMatchPercentage: Number(skillMatchPercentage) || 0,
      resume: selectedResume._id,
      resumeTitle: selectedResume.title,
      resumeFileName: selectedResume.originalName,
      status: "Applied",
    });

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Apply error:", error);

    res.status(500).json({
      message: "Server error while applying",
    });
  }
});

// ======================================================
// STUDENT - VIEW MY APPLICATIONS
// ======================================================

router.get("/my-applications", protect, async (req, res) => {
  try {
    const applications = await Application.find({
      student: req.user.id,
    })
      .populate("drive")
      .populate("resume", "title originalName")
      .sort({
        createdAt: -1,
      });
    res.status(200).json({
      applications,
    });
  } catch (error) {
    console.error("Fetch applications error:", error);

    res.status(500).json({
      message: "Server error while fetching applications",
    });
  }
});

// ======================================================
// RECRUITER / OFFICER - VIEW APPLICANTS FOR A DRIVE
// ======================================================

router.get(
  "/drive/:driveId/applicants",
  protect,
  authorizeRoles("recruiter", "officer"),
  async (req, res) => {
    try {
      const { driveId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(driveId)) {
        return res.status(400).json({
          message: "Invalid placement drive ID.",
        });
      }

      const drive = await PlacementDrive.findById(driveId);

      if (!drive) {
        return res.status(404).json({
          message: "Placement drive not found.",
        });
      }

      const applications = await Application.find({
        drive: driveId,
      })
        .populate(
          "student",
          "name email collegeId branch year cgpa backlogs skills",
        )
        .populate("resume", "title originalName")
        .sort({ createdAt: -1 });

      res.status(200).json({
        drive: {
          id: drive._id,
          companyName: drive.companyName,
          jobRole: drive.jobRole,
        },
        totalApplicants: applications.length,
        applications,
      });
    } catch (error) {
      console.error("Fetch drive applicants error:", error);

      res.status(500).json({
        message: "Server error while fetching applicants.",
      });
    }
  },
);

// ======================================================
// RECRUITER - VIEW DASHBOARD STATISTICS
// ======================================================

router.get(
  "/recruiter-stats",
  protect,
  authorizeRoles("recruiter"),
  async (req, res) => {
    try {
      // Find drives created by the logged-in recruiter
      const drives = await PlacementDrive.find({
        createdBy: req.user.id,
      }).select("_id");

      const driveIds = drives.map((drive) => drive._id);

      // Count applications belonging to these drives
      const [totalApplicants, shortlisted, selected] = await Promise.all([
        Application.countDocuments({
          drive: { $in: driveIds },
        }),

        Application.countDocuments({
          drive: { $in: driveIds },
          status: "Shortlisted",
        }),

        Application.countDocuments({
          drive: { $in: driveIds },
          status: { $in: ["Selected", "Placed"] },
        }),
      ]);

      res.status(200).json({
        totalDrives: drives.length,
        totalApplicants,
        shortlisted,
        selected,
      });
    } catch (error) {
      console.error("Recruiter statistics error:", error);

      res.status(500).json({
        message: "Failed to fetch recruiter statistics.",
      });
    }
  },
);

// ======================================================
// RECRUITER / OFFICER - VIEW SUBMITTED RESUME
// ======================================================

router.get(
  "/:id/resume",
  protect,
  authorizeRoles("recruiter", "officer"),
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid application ID.",
        });
      }

      const application = await Application.findById(id);

      if (!application) {
        return res.status(404).json({
          message: "Application not found.",
        });
      }

      // Recruiters can view resumes only for their own placement drives
      if (req.user.role === "recruiter") {
        const drive = await PlacementDrive.findById(application.drive);

        if (!drive || drive.createdBy?.toString() !== req.user.id) {
          return res.status(403).json({
            message: "You are not authorized to view this resume.",
          });
        }
      }

      if (!application.resume) {
        return res.status(404).json({
          message: "No resume was submitted with this application.",
        });
      }

      const resume = await Resume.findById(application.resume);

      if (!resume) {
        return res.status(404).json({
          message: "Submitted resume not found.",
        });
      }

      const uploadDirectory = path.resolve(
        __dirname,
        "..",
        "uploads",
        "resumes",
      );

      const filePath = path.resolve(__dirname, "..", resume.filePath);

      // Ensure the file is inside the resume upload directory
      if (!filePath.startsWith(uploadDirectory + path.sep)) {
        return res.status(400).json({
          message: "Invalid resume file path.",
        });
      }

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          message: "Resume file is missing from the server.",
        });
      }

      res.setHeader("Content-Type", "application/pdf");

      res.setHeader(
        "Content-Disposition",
        `inline; filename="${path.basename(resume.originalName)}"`,
      );

      res.sendFile(filePath);
    } catch (error) {
      console.error("View submitted resume error:", error);

      res.status(500).json({
        message: "Unable to open submitted resume.",
      });
    }
  },
);

// ======================================================
// PLACEMENT OFFICER - VIEW ALL APPLICATIONS
// ======================================================

router.get("/all", protect, authorizeRoles("officer"), async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("student", "name email collegeId branch year cgpa")
      .populate("drive")
      .sort({
        createdAt: -1,
      });
    res.status(200).json({
      applications,
    });
  } catch (error) {
    console.error("Fetch all applications error:", error);

    res.status(500).json({
      message: "Server error while fetching applications",
    });
  }
});

// ======================================================
// PLACEMENT OFFICER - UPDATE APPLICATION STATUS
// ======================================================

// ======================================================
// RECRUITER / OFFICER - UPDATE APPLICATION STATUS
// ======================================================

router.put(
  "/:id/status",
  protect,
  authorizeRoles("recruiter", "officer"),
  async (req, res) => {
    try {
      const { status } = req.body;

      const allowedStatuses = [
        "Applied",
        "Shortlisted",
        "Rejected",
        "Selected",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid application status.",
        });
      }

      const application = await Application.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          message: "Application not found.",
        });
      }

      // Recruiters can update applications only for their own drives
      if (req.user.role === "recruiter") {
        const drive = await PlacementDrive.findById(application.drive);

        if (!drive || drive.createdBy?.toString() !== req.user.id) {
          return res.status(403).json({
            message: "You are not authorized to update this application.",
          });
        }
      }

      const statusChanged = application.status !== status;

      if (!statusChanged) {
        return res.status(200).json({
          message: "Application already has this status.",
          emailSent: false,
          application,
        });
      }

      application.status = status;
      await application.save();

      const student = await User.findById(application.student);

      // Notify student about status changes
      if (["Shortlisted", "Rejected", "Selected"].includes(status)) {
        try {
          await Notification.create({
            recipient: application.student,
            title:
              status === "Shortlisted"
                ? "Application Shortlisted 🎉"
                : status === "Selected"
                  ? "Congratulations! You are Selected 🎉"
                  : "Application Rejected",
            message:
              status === "Shortlisted"
                ? `Your application for ${application.jobRole} at ${application.companyName} has been shortlisted.`
                : status === "Selected"
                  ? `Congratulations! You have been selected for ${application.jobRole} at ${application.companyName}. Await further instructions regarding your offer.`
                  : `Your application for ${application.jobRole} at ${application.companyName} was not shortlisted.`,
            type: "Application",
            relatedId: application._id,
          });
        } catch (notificationError) {
          console.error("Student notification error:", notificationError);
        }
      }

      // Notify placement officers when a recruiter selects a student
      if (status === "Selected" && req.user.role === "recruiter") {
        try {
          const officers = await User.find({ role: "officer" }).select("_id");

          if (officers.length > 0) {
            await Notification.insertMany(
              officers.map((officer) => ({
                recipient: officer._id,
                title: "Student Selected - Verification Required",
                message: `${student?.name || "A student"} has been selected by ${application.companyName} for the ${application.jobRole} role. Please verify the placement details.`,
                type: "PlacementVerification",
                relatedId: application._id,
              })),
            );
          }
        } catch (notificationError) {
          console.error("Officer notification error:", notificationError);
        }
      }

      // Send existing status emails for Shortlisted and Rejected
      let emailSent = false;

      if (
        student?.email &&
        ["Shortlisted", "Rejected", "Selected"].includes(status)
      ) {
        emailSent = await sendApplicationStatusEmail({
          studentName: student.name,
          studentEmail: student.email,
          companyName: application.companyName,
          jobRole: application.jobRole,
          status,
        });
      }

      res.status(200).json({
        message: `Application ${status.toLowerCase()} successfully.`,
        emailSent,
        application,
      });
    } catch (error) {
      console.error("Update status error:", error);

      res.status(500).json({
        message: "Server error while updating application status.",
      });
    }
  },
);

// ======================================================
// PLACEMENT OFFICER - SCHEDULE TECHNICAL/CODING ROUND
// ======================================================

router.put(
  "/:id/technical-round",
  protect,
  authorizeRoles("recruiter", "officer"),
  async (req, res) => {
    try {
      const {
        roundType,
        date,
        time,
        mode,
        meetingLink,
        location,
        instructions,
      } = req.body;

      // Validate required fields
      if (!roundType || !date || !time || !mode) {
        return res.status(400).json({
          message: "Round type, date, time and mode are required.",
        });
      }

      // Find application
      const application = await Application.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          message: "Application not found",
        });
      }

      // Only shortlisted students
      if (application.status !== "Shortlisted") {
        return res.status(400).json({
          message:
            "Technical/Coding Round can only be scheduled for shortlisted students.",
        });
      }

      // Find student
      const student = await User.findById(application.student);

      if (!student) {
        return res.status(404).json({
          message: "Student not found",
        });
      }
      const isReschedule = application.technicalRound?.scheduled === true;

      // Update technical round
      const technicalRoundData = {
        scheduled: true,
        roundType,
        date,
        time,
        mode,
        meetingLink: mode === "Online" ? meetingLink : "",
        location: mode === "Offline" ? location : "",
        instructions: instructions || "",
      };

      const updatedApplication = await Application.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            technicalRound: technicalRoundData,
          },
        },
        {
          new: true,
          runValidators: true,
        },
      );

      if (!updatedApplication) {
        return res.status(404).json({
          message: "Application not found.",
        });
      }

      // Create in-app notification for scheduled/rescheduled round
      await Notification.create({
        recipient: application.student,
        title: isReschedule
          ? "Technical Round Rescheduled 📅"
          : "Technical Round Scheduled 📅",
        message: isReschedule
          ? `Your ${roundType} for ${application.companyName} has been rescheduled to ${date} at ${time}.`
          : `Your ${roundType} for ${application.companyName} has been scheduled on ${date} at ${time}.`,
        type: "TechnicalRound",
        relatedId: application._id,
      });

      // ------------------------------------------
      // SEND EMAIL THROUGH BREVO
      // ------------------------------------------

      const emailSent = await sendTechnicalRoundEmail({
        studentName: student.name,
        studentEmail: student.email,
        companyName: application.companyName,
        jobRole: application.jobRole,
        roundType,
        date,
        time,
        mode,
        meetingLink,
        location,
        instructions,
        isReschedule,
      });

      res.status(200).json({
        message: "Technical/Coding Round scheduled successfully.",
        emailSent,
        application: updatedApplication,
      });
    } catch (error) {
      console.error("Technical round scheduling error:", error);

      res.status(500).json({
        message: "Server error while scheduling technical round.",
      });
    }
  },
);

// ======================================================
// STUDENT - ACCEPT OR DECLINE PLACEMENT OFFER
// ======================================================

router.put(
  "/:id/offer-response",
  protect,
  authorizeRoles("student"),
  async (req, res) => {
    try {
      const { offerStatus } = req.body;

      if (!["Accepted", "Declined"].includes(offerStatus)) {
        return res.status(400).json({
          message: "Invalid offer response.",
        });
      }

      const application = await Application.findOne({
        _id: req.params.id,
        student: req.user.id,
      });

      if (!application) {
        return res.status(404).json({
          message: "Application not found.",
        });
      }

      if (application.status !== "Selected") {
        return res.status(400).json({
          message: "You can respond only to a selected application.",
        });
      }

      if (application.placement.offerStatus !== "Pending") {
        return res.status(400).json({
          message: "You have already responded to this offer.",
        });
      }

      application.placement.offerStatus = offerStatus;
      await application.save();

      // Notify Placement Officers
      try {
        const officers = await User.find({
          role: "officer",
        }).select("_id");

        if (officers.length > 0) {
          await Notification.insertMany(
            officers.map((officer) => ({
              recipient: officer._id,
              title:
                offerStatus === "Accepted"
                  ? "Student Accepted Job Offer 🎉"
                  : "Student Declined Job Offer",
              message: `A student has ${offerStatus.toLowerCase()} the offer from ${application.companyName} for ${application.jobRole}. Please review the response.`,
              type: "PlacementVerification",
              relatedId: application._id,
            })),
          );
        }
      } catch (notificationError) {
        console.error("Officer notification error:", notificationError);
      }

      res.status(200).json({
        message: `Offer ${offerStatus.toLowerCase()} successfully.`,
        application,
      });
    } catch (error) {
      console.error("Offer response error:", error);

      res.status(500).json({
        message: "Server error while responding to offer.",
      });
    }
  },
);

// ======================================================
// PLACEMENT OFFICER - VERIFY AND CONFIRM PLACEMENT
// ======================================================

router.put(
  "/:id/verify-placement",
  protect,
  authorizeRoles("officer"),
  async (req, res) => {
    try {
      const application = await Application.findById(req.params.id);

      if (!application) {
        return res.status(404).json({
          message: "Application not found.",
        });
      }

      if (application.status !== "Selected") {
        return res.status(400).json({
          message: "Only selected students can be marked as placed.",
        });
      }

      if (application.placement.offerStatus !== "Accepted") {
        return res.status(400).json({
          message:
            "Student must accept the offer before placement verification.",
        });
      }

      if (application.status === "Placed") {
        return res.status(400).json({
          message: "This student is already marked as placed.",
        });
      }

      // Update placement verification details
      application.status = "Placed";
      application.placement.verifiedBy = req.user.id;
      application.placement.verifiedAt = new Date();

      await application.save();

      // Notify student about successful placement verification
      try {
        await Notification.create({
          recipient: application.student,
          title: "Placement Confirmed! 🎉",
          message: `Your placement at ${application.companyName} for ${application.jobRole} has been verified by the Placement Officer.`,
          type: "PlacementVerification",
          relatedId: application._id,
        });
      } catch (notificationError) {
        console.error("Placement notification error:", notificationError);
      }

      res.status(200).json({
        message: "Student placement verified successfully.",
        application,
      });
    } catch (error) {
      console.error("Placement verification error:", error);

      res.status(500).json({
        message: "Server error while verifying placement.",
      });
    }
  },
);

// Get applications pending placement verification (Officer only)
router.get(
  "/pending-placement-verifications",
  protect,
  authorizeRoles("officer"),
  async (req, res) => {
    try {
      const applications = await Application.find({
        status: "Selected",
        "placement.offerStatus": "Accepted",
      })
        .populate("student", "name email collegeId branch")
        .populate("drive", "companyName jobRole salary workLocation")
        .sort({ updatedAt: -1 });

      res.status(200).json({
        success: true,
        applications,
      });
    } catch (error) {
      console.error("Placement verification fetch error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch pending placement verifications",
      });
    }
  },
);

module.exports = router;
