const Certificate = require("../models/Certificate");
const fs = require("fs");
const path = require("path");

// Upload a certificate
const uploadCertificate = async (req, res) => {
  try {
    const {
      title,
      issuer,
      issueDate,
      credentialId,
      credentialUrl,
    } = req.body;

    if (!title || !issuer) {
      return res.status(400).json({
        message: "Certificate title and issuer are required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a certificate file.",
      });
    }

    const certificate = await Certificate.create({
      student: req.user.id,
      title,
      issuer,
      issueDate: issueDate || null,
      credentialId: credentialId || "",
      credentialUrl: credentialUrl || "",
      filePath: `uploads/certificates/${req.file.filename}`,
      originalName: req.file.originalname,
    });

    res.status(201).json({
      message: "Certificate uploaded successfully.",
      certificate,
    });
  } catch (error) {
    console.error("Certificate upload error:", error);
    res.status(500).json({
      message: "Failed to upload certificate.",
    });
  }
};

// Get all certificates of logged-in student
const getCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({
      student: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(certificates);
  } catch (error) {
    console.error("Get certificates error:", error);
    res.status(500).json({
      message: "Failed to fetch certificates.",
    });
  }
};

// View a certificate in the browser
const viewCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      student: req.user.id,
    });

    if (!certificate) {
      return res.status(404).json({
        message: "Certificate not found.",
      });
    }

    const filePath = path.join(__dirname, "..", certificate.filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "Certificate file not found.",
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    console.error("View certificate error:", error);
    res.status(500).json({
      message: "Failed to view certificate.",
    });
  }
};

// Download a certificate
const downloadCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      student: req.user.id,
    });

    if (!certificate) {
      return res.status(404).json({
        message: "Certificate not found.",
      });
    }

    const filePath = path.join(__dirname, "..", certificate.filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "Certificate file not found.",
      });
    }

    res.download(filePath, certificate.originalName);
  } catch (error) {
    console.error("Download certificate error:", error);
    res.status(500).json({
      message: "Failed to download certificate.",
    });
  }
};

// Delete a certificate
const deleteCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      student: req.user.id,
    });

    if (!certificate) {
      return res.status(404).json({
        message: "Certificate not found.",
      });
    }

    const filePath = path.join(__dirname, "..", certificate.filePath);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Certificate.deleteOne({ _id: certificate._id });

    res.status(200).json({
      message: "Certificate deleted successfully.",
    });
  } catch (error) {
    console.error("Delete certificate error:", error);
    res.status(500).json({
      message: "Failed to delete certificate.",
    });
  }
};

module.exports = {
  uploadCertificate,
  getCertificates,
  viewCertificate,
  downloadCertificate,
  deleteCertificate,
};