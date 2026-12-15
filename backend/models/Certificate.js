const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    issuer: {
      type: String,
      required: true,
      trim: true,
    },

    issueDate: {
      type: Date,
      default: null,
    },

    credentialId: {
      type: String,
      trim: true,
      default: "",
    },

    credentialUrl: {
      type: String,
      trim: true,
      default: "",
    },

    filePath: {
      type: String,
      required: true,
    },

    originalName: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Certificate", certificateSchema);