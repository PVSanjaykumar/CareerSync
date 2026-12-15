const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

async function updateStaffPassword(email, role, newPassword) {
  if (!newPassword) {
    throw new Error(`${role} password is missing from .env`);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const user = await User.findOneAndUpdate(
    { email, role },
    { password: hashedPassword },
    { new: true }
  );

  if (!user) {
    throw new Error(`${role} account not found.`);
  }

  console.log(`${role} password updated successfully.`);
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected.");

    await updateStaffPassword(
      "recruiter@careersync.com",
      "recruiter",
      process.env.RECRUITER_PASSWORD
    );

    await updateStaffPassword(
      "officer@careersync.com",
      "officer",
      process.env.OFFICER_PASSWORD
    );

    console.log("All staff passwords updated successfully.");
  } catch (error) {
    console.error("Password update error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();