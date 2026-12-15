const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlacementDrive",
      required: true,
    },

    companyName: {
      type: String,
      required: true,
    },

    jobRole: {
      type: String,
      required: true,
    },

    salary: {
      type: String,
    },

    driveDate: {
      type: String,
    },

    driveLocation: {
      type: String,
    },

    workLocation: {
      type: String,
    },

    skillMatchPercentage: {
      type: Number,
      default: 0,
    },

    // ------------------------------------------
    // RESUME SUBMITTED WITH APPLICATION
    // ------------------------------------------
    // Resume submitted with this application
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
    },

    resumeTitle: {
      type: String,
    },

    resumeFileName: {
      type: String,
    },

    // ------------------------------------------
    // APPLICATION STATUS
    // ------------------------------------------

    status: {
      type: String,
      enum: ["Applied", "Shortlisted", "Rejected", "Selected", "Placed"],
      default: "Applied",
    },

    // ------------------------------------------
    // PLACEMENT VERIFICATION
    // ------------------------------------------

    placement: {
      offerStatus: {
        type: String,
        enum: ["Pending", "Accepted", "Declined"],
        default: "Pending",
      },

      offeredRole: {
        type: String,
        default: "",
      },

      offeredCTC: {
        type: String,
        default: "",
      },

      offerDate: {
        type: Date,
        default: null,
      },

      joiningDate: {
        type: Date,
        default: null,
      },

      verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      verifiedAt: {
        type: Date,
        default: null,
      },
    },

    // ------------------------------------------
    // TECHNICAL / CODING ROUND
    // ------------------------------------------

    technicalRound: {
      scheduled: {
        type: Boolean,
        default: false,
      },

      roundType: {
        type: String,
        enum: ["Technical Round", "Coding Round"],
      },

      date: {
        type: String,
      },

      time: {
        type: String,
      },

      mode: {
        type: String,
        enum: ["Online", "Offline"],
      },

      meetingLink: {
        type: String,
      },

      location: {
        type: String,
      },

      instructions: {
        type: String,
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Application", applicationSchema);
