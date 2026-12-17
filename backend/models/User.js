const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // ==========================================
    // BASIC INFORMATION
    // ==========================================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    collegeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    contact: {
      type: String,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    passwordResetToken: {
      type: String,
      default: null,
    },

    passwordResetExpires: {
      type: Date,
      default: null,
    },

    // ==========================================
    // ROLE
    // ==========================================

    role: {
      type: String,
      enum: ["student", "recruiter", "officer"],
      default: "student",
    },

    // ==========================================
    // ACADEMIC INFORMATION
    // ==========================================

    branch: {
      type: String,
      trim: true,
    },

    year: {
      type: String,
      trim: true,
    },

    cgpa: {
      type: Number,
    },

    backlogs: {
      type: Number,
      default: 0,
    },

    // ==========================================
    // STUDENT CAREER INFORMATION
    // ==========================================

    skills: {
      type: [String],
      default: [],
    },

    projects: {
      type: [String],
      default: [],
    },

    internships: {
      type: [String],
      default: [],
    },

    certifications: {
      type: [String],
      default: [],
    },

    github: {
      type: String,
      trim: true,
    },

    linkedin: {
      type: String,
      trim: true,
    },

    resume: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
