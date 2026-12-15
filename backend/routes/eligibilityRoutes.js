const express = require("express");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Normalize branch names to standard abbreviations
const normalizeBranch = (branch) => {
  const value = String(branch || "")
    .trim()
    .toLowerCase();

  const branchAliases = {
    "computer science & engineering": "cse",
    "computer science and engineering": "cse",
    "computer science engineering": "cse",
    cse: "cse",

    "electronics and communication engineering": "ece",
    "electronics & communication engineering": "ece",
    ece: "ece",

    "electrical and electronics engineering": "eee",
    "electrical & electronics engineering": "eee",
    eee: "eee",

    "chemical engineering": "chemical",
    chemical: "chemical",

    "mechanical engineering": "mechanical",
    mechanical: "mechanical",

    "civil engineering": "civil",
    civil: "civil",

    "metallurgical & materials engineering": "mme",
    "metallurgical and materials engineering": "mme",
    mme: "mme",
  };

  return branchAliases[value] || value;
};

// Support both arrays and comma-separated strings
const normalizeList = (value) => {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  return items.map((item) => String(item).trim().toLowerCase()).filter(Boolean);
};

router.post("/check", protect, async (req, res) => {
  try {
    const student = await User.findById(req.user.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    const { minCGPA, maxBacklogs, branches, skills } = req.body;

    // Validate student academic information
    if (
      student.cgpa === undefined ||
      student.cgpa === null ||
      !student.branch
    ) {
      return res.status(400).json({
        message:
          "Please complete your academic profile, including CGPA and branch, before checking eligibility.",
      });
    }

    const reasons = [];

    // 1. CGPA CHECK
    const cgpaEligible = Number(student.cgpa) >= Number(minCGPA);

    if (!cgpaEligible) {
      reasons.push(
        `Minimum CGPA required: ${minCGPA}. Your CGPA: ${student.cgpa}`,
      );
    }

    // 2. BACKLOG CHECK
    const studentBacklogs = Number(student.backlogs ?? 0);

    const backlogEligible = studentBacklogs <= Number(maxBacklogs);

    if (!backlogEligible) {
      reasons.push(
        `Maximum backlogs allowed: ${maxBacklogs}. Your backlogs: ${studentBacklogs}`,
      );
    }

    // 3. BRANCH CHECK
    const eligibleBranches = normalizeList(branches).map(normalizeBranch);

    const studentBranch = normalizeBranch(student.branch);

    const branchEligible =
      eligibleBranches.length === 0 || eligibleBranches.includes(studentBranch);

    if (!branchEligible) {
      reasons.push(
        `Eligible branches: ${eligibleBranches.join(", ")}. Your branch: ${student.branch}`,
      );
    }

    // 4. SKILL MATCH
    const requiredSkills = normalizeList(skills);

    const studentSkills = normalizeList(student.skills);

    const matchingSkills = requiredSkills.filter((skill) =>
      studentSkills.includes(skill),
    );

    const skillMatchPercentage =
      requiredSkills.length > 0
        ? Math.round((matchingSkills.length / requiredSkills.length) * 100)
        : 100;

    const skillEligible = skillMatchPercentage >= 75;

    if (!skillEligible) {
      reasons.push(
        `Skill match is ${skillMatchPercentage}%. Minimum required skill match is 75%.`,
      );
    }

    // 5. FINAL ELIGIBILITY
    const eligible =
      cgpaEligible && backlogEligible && branchEligible && skillEligible;

    return res.status(200).json({
      eligible,
      skillMatchPercentage,
      matchingSkills,
      requiredSkills,
      reasons,
    });
  } catch (error) {
    console.error("Eligibility error:", error);

    return res.status(500).json({
      message: "Server error while checking eligibility",
    });
  }
});

module.exports = router;
