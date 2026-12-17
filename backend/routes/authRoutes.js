const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const crypto = require("crypto");
const { sendPasswordResetEmail } = require("../services/emailService");

const router = express.Router();

// ======================================================
// STUDENT REGISTRATION
// ======================================================

router.post("/register", async (req, res) => {
  try {
    const { name, collegeId, email, contact, branch, year, password } =
      req.body;

    // ------------------------------------------
    // REQUIRED FIELDS
    // ------------------------------------------

    if (
      !name ||
      !collegeId ||
      !email ||
      !contact ||
      !branch ||
      !year ||
      !password
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    // ------------------------------------------
    // NORMALIZE DATA
    // ------------------------------------------

    const normalizedCollegeId = collegeId.trim().toUpperCase();

    const normalizedEmail = email.trim().toLowerCase();

    // ------------------------------------------
    // CHECK COLLEGE ID
    // ------------------------------------------

    const existingCollegeId = await User.findOne({
      collegeId: normalizedCollegeId,
    });

    if (existingCollegeId) {
      return res.status(400).json({
        message: "This College ID is already registered.",
      });
    }

    // ------------------------------------------
    // CHECK EMAIL
    // ------------------------------------------

    const existingEmail = await User.findOne({
      email: normalizedEmail,
    });

    if (existingEmail) {
      return res.status(400).json({
        message: "This college email is already registered.",
      });
    }

    // ------------------------------------------
    // PASSWORD HASH
    // ------------------------------------------

    const hashedPassword = await bcrypt.hash(password, 10);

    // ------------------------------------------
    // CREATE STUDENT
    // ------------------------------------------

    const student = await User.create({
      name: name.trim(),

      collegeId: normalizedCollegeId,

      email: normalizedEmail,

      contact: contact.trim(),

      password: hashedPassword,

      branch: branch.trim(),

      year: year.trim(),

      role: "student",
    });

    // ------------------------------------------
    // RESPONSE
    // ------------------------------------------

    res.status(201).json({
      message: "Student registration successful.",

      student: {
        id: student._id,
        name: student.name,
        collegeId: student.collegeId,
        email: student.email,
        contact: student.contact,
        branch: student.branch,
        year: student.year,
        role: student.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      message: "Server error during registration.",
    });
  }
});

// ======================================================
// STUDENT LOGIN
// ======================================================

router.post("/login", async (req, res) => {
  try {
    const { collegeId, password } = req.body;

    // ------------------------------------------
    // VALIDATION
    // ------------------------------------------

    if (!collegeId || !password) {
      return res.status(400).json({
        message: "College ID and password are required.",
      });
    }

    // ------------------------------------------
    // FIND STUDENT
    // ------------------------------------------

    const student = await User.findOne({
      collegeId: collegeId.trim().toUpperCase(),
    });

    if (!student) {
      return res.status(401).json({
        message: "Invalid College ID or password.",
      });
    }

    // ------------------------------------------
    // PASSWORD CHECK
    // ------------------------------------------

    const passwordMatch = await bcrypt.compare(password, student.password);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid College ID or password.",
      });
    }

    // ------------------------------------------
    // ONLY STUDENT LOGIN HERE
    // ------------------------------------------

    if (student.role !== "student") {
      return res.status(403).json({
        message: "This login is only for students.",
      });
    }

    // ------------------------------------------
    // CREATE JWT
    // ------------------------------------------

    const token = jwt.sign(
      {
        id: student._id,
        role: student.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    // ------------------------------------------
    // RESPONSE
    // ------------------------------------------

    res.status(200).json({
      message: "Login successful.",

      token,

      student: {
        id: student._id,
        name: student.name,
        collegeId: student.collegeId,
        email: student.email,
        contact: student.contact,
        branch: student.branch,
        year: student.year,
        cgpa: student.cgpa,
        backlogs: student.backlogs,
        skills: student.skills,
        projects: student.projects,
        internships: student.internships,
        certifications: student.certifications,
        github: student.github,
        linkedin: student.linkedin,
        role: student.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Server error during login.",
    });
  }
});


// ======================================================
// STUDENT FORGOT PASSWORD
// ======================================================

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find only student accounts
    const student = await User.findOne({
      email: normalizedEmail,
      role: "student",
    });

    const message =
      "If an account exists with this email, a password reset link will be sent.";

    // Avoid revealing whether an account exists
    if (!student) {
      return res.status(200).json({ message });
    }

    if (!process.env.FRONTEND_URL) {
      console.error("FRONTEND_URL is missing.");
      return res.status(500).json({
        message: "Password reset is temporarily unavailable.",
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token
    student.passwordResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires in 15 minutes
    student.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await student.save();

    const frontendUrl = process.env.FRONTEND_URL.replace(/\/$/, "");

    const resetUrl =
      `${frontendUrl}/reset-password/${resetToken}`;

    // Send reset email through Brevo
    const emailSent = await sendPasswordResetEmail({
      studentName: student.name,
      studentEmail: student.email,
      resetUrl,
    });

    if (!emailSent) {
      student.passwordResetToken = null;
      student.passwordResetExpires = null;
      await student.save();

      return res.status(200).json({ message });
    }

    return res.status(200).json({ message });

  } catch (error) {
    console.error("Student forgot password error:", error);

    return res.status(500).json({
      message: "Unable to process your request. Please try again.",
    });
  }
});


// ======================================================
// STUDENT RESET PASSWORD
// ======================================================

router.post("/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      return res.status(400).json({
        message: "Please enter and confirm your new password.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match.",
      });
    }

    // Hash the received reset token
    const hashedResetToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find only students with a valid, unexpired token
    const student = await User.findOne({
      passwordResetToken: hashedResetToken,
      passwordResetExpires: { $gt: new Date() },
      role: "student",
    });

    if (!student) {
      return res.status(400).json({
        message: "Reset link is invalid or has expired.",
      });
    }

    // Hash and update the new password
    student.password = await bcrypt.hash(password, 10);

    // Invalidate token after successful reset
    student.passwordResetToken = null;
    student.passwordResetExpires = null;

    await student.save();

    return res.status(200).json({
      message: "Password reset successful. You can now log in.",
    });

  } catch (error) {
    console.error("Student reset password error:", error);

    return res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
});


// ======================================================
// RECRUITER / PLACEMENT OFFICER LOGIN
// ======================================================

router.post("/staff-login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        message: "Email, password and role are required.",
      });
    }

    // Only recruiter and officer can use this endpoint
    if (!["recruiter", "officer"].includes(role)) {
      return res.status(400).json({
        message: "Invalid staff role.",
      });
    }

    // Find account using email and requested role
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      role,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Staff login error:", error);

    res.status(500).json({
      message: "Server error during staff login.",
    });
  }
});

module.exports = router;
