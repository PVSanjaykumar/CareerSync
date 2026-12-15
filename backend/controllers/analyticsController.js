const User = require("../models/User");
const Application = require("../models/Application");
const PlacementDrive = require("../models/PlacementDrive");

// GET PLACEMENT ANALYTICS
const getPlacementAnalytics = async (req, res) => {
  try {
    // Student statistics
    const totalStudents = await User.countDocuments({
      role: "student",
    });

    // Drive statistics
    const totalDrives = await PlacementDrive.countDocuments();

    const approvedDrives = await PlacementDrive.countDocuments({
      status: "Approved",
    });

    const pendingDrives = await PlacementDrive.countDocuments({
      status: "Pending",
    });

    const rejectedDrives = await PlacementDrive.countDocuments({
      status: "Rejected",
    });

    const placedStudents = await Application.countDocuments({
      status: "Placed",
    });

    // Application statistics
    const totalApplications = await Application.countDocuments();

    const shortlistedApplications = await Application.countDocuments({
      status: "Shortlisted",
    });

    const rejectedApplications = await Application.countDocuments({
      status: "Rejected",
    });

    const pendingApplications = await Application.countDocuments({
      status: "Applied",
    });

    // Technical round statistics
    const technicalRoundsScheduled = await Application.countDocuments({
      "technicalRound.scheduled": true,
    });

    // Average skill match
    const skillMatch = await Application.aggregate([
      {
        $group: {
          _id: null,
          average: {
            $avg: "$skillMatchPercentage",
          },
        },
      },
    ]);

    // Company-wise applications
    const companyStatistics = await Application.aggregate([
      {
        $group: {
          _id: "$companyName",
          totalApplications: {
            $sum: 1,
          },
          shortlisted: {
            $sum: {
              $cond: [{ $eq: ["$status", "Shortlisted"] }, 1, 0],
            },
          },
          rejected: {
            $sum: {
              $cond: [{ $eq: ["$status", "Rejected"] }, 1, 0],
            },
          },
        },
      },
      {
        $sort: {
          totalApplications: -1,
        },
      },
    ]);

    res.status(200).json({
      students: {
        total: totalStudents,
      },

      drives: {
        total: totalDrives,
        approved: approvedDrives,
        pending: pendingDrives,
        rejected: rejectedDrives,
      },

      applications: {
        total: totalApplications,
        shortlisted: shortlistedApplications,
        rejected: rejectedApplications,
        pending: pendingApplications,
        placed: placedStudents,
      },

      technicalRoundsScheduled,

      averageSkillMatch: Number((skillMatch[0]?.average || 0).toFixed(2)),

      companyStatistics,
    });
  } catch (error) {
    console.error("Placement analytics error:", error);

    res.status(500).json({
      message: "Unable to fetch placement analytics.",
    });
  }
};

module.exports = {
  getPlacementAnalytics,
};
