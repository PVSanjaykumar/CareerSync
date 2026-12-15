const mongoose = require("mongoose");

const placementDriveSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },

    recruiterName: {
      type: String,
      required: true,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
    },

    hrEmail: {
      type: String,
      required: true,
      trim: true,
    },

    website: {
      type: String,
      default: "",
    },

    jobRole: {
      type: String,
      required: true,
      trim: true,
    },

    workLocation: {
      type: String,
      required: true,
    },

    jobDescription: {
      type: String,
      required: true,
    },

    salary: {
      type: String,
      required: true,
    },

    employmentType: {
      type: String,
      required: true,
    },

    minCGPA: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },

    maxBacklogs: {
      type: Number,
      required: true,
      min: 0,
    },

    branches: {
      type: [String],
      required: true,
    },

    skills: {
      type: [String],
      default: [],
    },

    driveDate: {
      type: Date,
      required: true,
    },

    driveLocation: {
      type: String,
      required: true,
    },

    instructions: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    rejectionReason: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("PlacementDrive", placementDriveSchema);
