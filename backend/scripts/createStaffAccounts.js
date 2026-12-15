const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

const createStaffAccount = async ({
  name,
  collegeId,
  email,
  password,
  role,
}) => {
  if (!name || !collegeId || !email || !password) {
    throw new Error(`Missing environment variables for ${role}`);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedCollegeId = collegeId.trim().toUpperCase();

  // Prevent duplicate accounts
  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      { collegeId: normalizedCollegeId },
    ],
  });

  if (existingUser) {
    console.log(`${role} account already exists. Skipping.`);
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create account
  await User.create({
    name,
    collegeId: normalizedCollegeId,
    email: normalizedEmail,
    password: hashedPassword,
    role,
  });

  console.log(`${role} account created successfully.`);
};

const setupStaffAccounts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected.");

    await createStaffAccount({
      name: process.env.RECRUITER_NAME,
      collegeId: process.env.RECRUITER_COLLEGE_ID,
      email: process.env.RECRUITER_EMAIL,
      password: process.env.RECRUITER_PASSWORD,
      role: "recruiter",
    });

    await createStaffAccount({
      name: process.env.OFFICER_NAME,
      collegeId: process.env.OFFICER_COLLEGE_ID,
      email: process.env.OFFICER_EMAIL,
      password: process.env.OFFICER_PASSWORD,
      role: "officer",
    });

    console.log("Staff account setup completed.");
  } catch (error) {
    console.error("Staff setup error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

setupStaffAccounts();