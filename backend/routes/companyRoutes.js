
const express = require("express");
const Company = require("../models/Company");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

// CREATE COMPANY
router.post(
  "/",
  protect,
  authorizeRoles("recruiter"),
  async (req, res) => {
    try {
      const {
        companyName,
        description,
        website,
        email,
        contactPerson,
        contactNumber,
        headquarters,
        officeAddress,
        logo,
      } = req.body;

      if (!companyName?.trim()) {
        return res.status(400).json({
          message: "Company name is required.",
        });
      }

      const existingCompany = await Company.findOne({
        recruiter: req.user.id,
        companyName: companyName.trim(),
      });

      if (existingCompany) {
        return res.status(409).json({
          message: "You have already registered this company.",
        });
      }

      const company = await Company.create({
        recruiter: req.user.id,
        companyName,
        description,
        website,
        email,
        contactPerson,
        contactNumber,
        headquarters,
        officeAddress,
        logo,
      });

      res.status(201).json({
        message: "Company registered successfully.",
        company,
      });
    } catch (error) {
      console.error("Create company error:", error);
      res.status(500).json({
        message: "Failed to register company.",
      });
    }
  }
);

// GET RECRUITER COMPANIES
router.get(
  "/",
  protect,
  authorizeRoles("recruiter"),
  async (req, res) => {
    try {
      const companies = await Company.find({
        recruiter: req.user.id,
      }).sort({ createdAt: -1 });

      res.status(200).json({ companies });
    } catch (error) {
      console.error("Fetch companies error:", error);
      res.status(500).json({
        message: "Failed to fetch companies.",
      });
    }
  }
);

// UPDATE COMPANY
router.put(
  "/:id",
  protect,
  authorizeRoles("recruiter"),
  async (req, res) => {
    try {
      const allowedFields = [
        "companyName",
        "description",
        "website",
        "email",
        "contactPerson",
        "contactNumber",
        "headquarters",
        "officeAddress",
        "logo",
      ];

      const updates = {};

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      });

      if (
        updates.companyName !== undefined &&
        !updates.companyName.trim()
      ) {
        return res.status(400).json({
          message: "Company name cannot be empty.",
        });
      }

      const company = await Company.findOneAndUpdate(
        {
          _id: req.params.id,
          recruiter: req.user.id,
        },
        { $set: updates },
        {
          new: true,
          runValidators: true,
        },
      );

      if (!company) {
        return res.status(404).json({
          message: "Company not found.",
        });
      }

      res.status(200).json({
        message: "Company updated successfully.",
        company,
      });
    } catch (error) {
      console.error("Update company error:", error);
      res.status(500).json({
        message: "Failed to update company.",
      });
    }
  }
);

// DELETE COMPANY
router.delete(
  "/:id",
  protect,
  authorizeRoles("recruiter"),
  async (req, res) => {
    try {
      const company = await Company.findOneAndDelete({
        _id: req.params.id,
        recruiter: req.user.id,
      });

      if (!company) {
        return res.status(404).json({
          message: "Company not found.",
        });
      }

      res.status(200).json({
        message: "Company deleted successfully.",
      });
    } catch (error) {
      console.error("Delete company error:", error);
      res.status(500).json({
        message: "Failed to delete company.",
      });
    }
  }
);

module.exports = router;
