const mongoose = require("mongoose");

const careerApplicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: String,
      trim: true,
      default: "",
    },
    jobTitle: {
      type: String,
      trim: true,
      default: "",
    },
    fullName: {
      type: String,
      trim: true,
      required: [true, "Full name is required"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "Email is required"],
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    coverMessage: {
      type: String,
      trim: true,
      default: "",
    },
    message: {
      type: String,
      trim: true,
      default: "",
    },
    resumeUrl: {
      type: String,
      trim: true,
      default: "",
    },
    resumeFileName: {
      type: String,
      trim: true,
      default: "",
    },
    resumeMimeType: {
      type: String,
      trim: true,
      default: "",
    },
    resumeFileSize: {
      type: Number,
      default: 0,
    },
    resumeData: {
      type: Buffer,
      select: false,
    },
    status: {
      type: String,
      enum: ["new", "reviewed", "shortlisted", "rejected"],
      default: "new",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CareerApplication", careerApplicationSchema);
