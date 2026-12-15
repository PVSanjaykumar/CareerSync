const mongoose = require("mongoose");
const Application = require("../models/Application");
const PlacementDrive = require("../models/PlacementDrive");
const User = require("../models/User");
const { sendNewDriveEmail } = require("../services/emailService");
const Notification = require("../models/Notification");
const Company = require("../models/Company");

// @desc    Create a new placement drive
// @route   POST /api/drives
// @access  Recruiter
const createDrive = async (req, res) => {
  try {
    const {
      company,
      recruiterName,
      hrEmail,
      jobRole,
      workLocation,
      jobDescription,
      salary,
      employmentType,
      minCGPA,
      maxBacklogs,
      branches,
      skills,
      driveDate,
      driveLocation,
      instructions,
    } = req.body;

    if (!company || !mongoose.Types.ObjectId.isValid(company)) {
      return res.status(400).json({
        message: "Please select a valid company.",
      });
    }

    const selectedCompany = await Company.findOne({
      _id: company,
      recruiter: req.user.id,
    });

    if (!selectedCompany) {
      return res.status(400).json({
        message: "Please select a valid company registered under your account.",
      });
    }

    if (!selectedCompany) {
      return res.status(400).json({
        message: "Please select a valid company registered under your account.",
      });
    }

    if (
      !recruiterName ||
      !hrEmail ||
      !jobRole ||
      !workLocation ||
      !jobDescription ||
      !salary ||
      !employmentType ||
      minCGPA === undefined ||
      maxBacklogs === undefined ||
      !branches ||
      !driveDate ||
      !driveLocation
    ) {
      return res.status(400).json({
        message: "Please provide all required placement drive details",
      });
    }

    const drive = await PlacementDrive.create({
      company: selectedCompany._id,
      companyName: selectedCompany.companyName,
      recruiterName,
      createdBy: req.user.id, // Store the logged-in recruiter's ID
      hrEmail,
      website: selectedCompany.website || "",
      jobRole,
      workLocation,
      jobDescription,
      salary,
      employmentType,
      minCGPA,
      maxBacklogs,
      branches: Array.isArray(branches)
        ? branches
        : branches.split(",").map((branch) => branch.trim()),
      skills: Array.isArray(skills)
        ? skills
        : skills
          ? skills.split(",").map((skill) => skill.trim())
          : [],
      driveDate,
      driveLocation,
      instructions,
      status: "Pending",
    });

    // Notify all placement officers about the new drive
    try {
      const officers = await User.find({
        role: "officer",
      }).select("_id");

      if (officers.length > 0) {
        const notifications = officers.map((officer) => ({
          recipient: officer._id,
          title: "New Placement Drive Submitted 🎯",
          message: `${drive.companyName} has submitted a placement drive for ${drive.jobRole}. Please review the drive and approve or reject it.`,
          type: "PlacementDrive",
          relatedId: drive._id,
        }));

        await Notification.insertMany(notifications);
      }
    } catch (notificationError) {
      console.error("Officer drive notification error:", notificationError);
    }

    // Return successful response
    res.status(201).json({
      message: "Placement drive submitted successfully",
      drive,
    });
  } catch (error) {
    console.error("Create drive error:", error);

    res.status(500).json({
      message: "Failed to create placement drive",
      error: error.message,
    });
  }
};

// @desc    Get all placement drives
// @route   GET /api/drives
// @access  Recruiter / Placement Officer

const getAllDrives = async (req, res) => {
  try {
    let query = {};

    // Recruiters can view only their own drives
    if (req.user.role === "recruiter") {
      query = {
        createdBy: new mongoose.Types.ObjectId(req.user.id),
      };
    }

    // Officers can view all drives
    const drives = await PlacementDrive.find(query).sort({
      createdAt: -1,
    });

    res.status(200).json(drives);
  } catch (error) {
    console.error("Get drives error:", error);

    res.status(500).json({
      message: "Failed to fetch placement drives",
    });
  }
};

// @desc    Get approved placement drives
// @route   GET /api/drives/approved
// @access  Student
const getApprovedDrives = async (req, res) => {
  try {
    const drives = await PlacementDrive.find({
      status: "Approved",
    }).sort({
      driveDate: 1,
    });

    res.status(200).json(drives);
  } catch (error) {
    console.error("Get approved drives error:", error);

    res.status(500).json({
      message: "Failed to fetch approved drives",
    });
  }
};

// @desc    Approve a placement drive
// @route   PUT /api/drives/:id/approve
// @access  Placement Officer

// @desc    Approve a placement drive and notify students
// @route   PUT /api/drives/:id/approve
// @access  Placement Officer

const approveDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.findById(req.params.id);

    if (!drive) {
      return res.status(404).json({
        message: "Placement drive not found",
      });
    }

    // Prevent duplicate notifications
    const isNewApproval = drive.status !== "Approved";

    drive.status = "Approved";
    drive.rejectionReason = "";

    await drive.save();

    let totalEmails = 0;
    let successfulEmails = 0;

    if (isNewApproval) {
      try {
        // Retrieve all registered students
        const students = await User.find({
          role: "student",
          email: { $exists: true, $ne: "" },
        }).select("_id name email branch cgpa backlogs");

        // Preserve existing in-app notifications for all students
        if (students.length > 0) {
          const notifications = students.map((student) => ({
            recipient: student._id,
            title: "New Placement Drive Approved 🎯",
            message: `${drive.companyName} has a new approved placement drive for ${drive.jobRole}. Check your dashboard for details and eligibility.`,
            type: "PlacementDrive",
            relatedId: drive._id,
          }));

          await Notification.insertMany(notifications);
        }

        // Find eligible students
        const eligibleStudents = students.filter((student) => {
          const branchEligible = drive.branches.some(
            (branch) =>
              branch.trim().toLowerCase() ===
              (student.branch || "").trim().toLowerCase(),
          );

          const cgpaEligible =
            student.cgpa != null && student.cgpa >= drive.minCGPA;

          const backlogEligible = student.backlogs <= drive.maxBacklogs;

          return branchEligible && cgpaEligible && backlogEligible;
        });

        totalEmails = eligibleStudents.length;

        // Send emails only to eligible students
        const results = await Promise.all(
          eligibleStudents.map((student) =>
            sendNewDriveEmail({
              studentName: student.name,
              studentEmail: student.email,
              companyName: drive.companyName,
              jobRole: drive.jobRole,
              salary: drive.salary,
              driveDate: drive.driveDate,
              workLocation: drive.workLocation,
            }),
          ),
        );

        successfulEmails = results.filter(Boolean).length;
      } catch (notificationError) {
        console.error("Placement drive notification error:", notificationError);
      }
    }

    res.status(200).json({
      message: "Placement drive approved successfully",
      notificationsSent: successfulEmails,
      totalEligibleStudents: totalEmails,
      drive,
    });
  } catch (error) {
    console.error("Approve drive error:", error);

    res.status(500).json({
      message: "Failed to approve placement drive",
    });
  }
};

// @desc    Reject a placement drive
// @route   PUT /api/drives/:id/reject
// @access  Placement Officer
const rejectDrive = async (req, res) => {
  try {
    const { rejectionReason } = req.body;

    const drive = await PlacementDrive.findById(req.params.id);

    if (!drive) {
      return res.status(404).json({
        message: "Placement drive not found",
      });
    }

    drive.status = "Rejected";
    drive.rejectionReason = rejectionReason || "";

    await drive.save();

    res.status(200).json({
      message: "Placement drive rejected successfully",
      drive,
    });
  } catch (error) {
    console.error("Reject drive error:", error);

    res.status(500).json({
      message: "Failed to reject placement drive",
    });
  }
};

// @desc    Permanently delete a placement drive and related records
// @route   DELETE /api/drives/:id
// @access  Placement Officer

const deleteDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.findById(req.params.id);

    if (!drive) {
      return res.status(404).json({
        message: "Placement drive not found",
      });
    }

    // Find all applications associated with this drive
    const applications = await Application.find({
      drive: drive._id,
    }).select("_id");

    const applicationIds = applications.map((app) => app._id);

    // Delete notifications related to the drive
    // and its applications
    await Notification.deleteMany({
      $or: [{ relatedId: drive._id }, { relatedId: { $in: applicationIds } }],
    });

    // Delete applications associated with this drive
    await Application.deleteMany({
      drive: drive._id,
    });

    // Permanently delete the placement drive
    await PlacementDrive.findByIdAndDelete(drive._id);

    res.status(200).json({
      message: "Placement drive and related applications deleted successfully",
    });
  } catch (error) {
    console.error("Delete drive error:", error);

    res.status(500).json({
      message: "Failed to delete placement drive",
    });
  }
};

module.exports = {
  createDrive,
  getAllDrives,
  getApprovedDrives,
  approveDrive,
  rejectDrive,
  deleteDrive,
};
