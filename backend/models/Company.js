
const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    website: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
    },

    contactPerson: {
      type: String,
      default: "",
    },

    contactNumber: {
      type: String,
      default: "",
    },

    headquarters: {
      type: String,
      default: "",
    },

    officeAddress: {
      type: String,
      default: "",
    },

    logo: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

companySchema.index(
  { recruiter: 1, companyName: 1 },
  { unique: true },
);

module.exports = mongoose.model("Company", companySchema);
