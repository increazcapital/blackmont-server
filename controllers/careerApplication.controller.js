const CareerApplication = require("../models/careerApplication.model");
const sendMail = require("../utils/sendMail");

function buildResumeUrl(req) {
  if (!req.file) return "";
  return `/uploads/career-resumes/${req.file.filename}`;
}

function buildResumeAttachment(req) {
  if (!req.file?.path) return [];

  return [
    {
      filename: req.file.originalname || req.file.filename,
      path: req.file.path,
      contentType: req.file.mimetype,
    },
  ];
}

async function submitCareerApplication(req, res) {
  try {
    const message = req.body.coverMessage || req.body.message || "";
    const application = await CareerApplication.create({
      jobId: req.body.jobId || "",
      jobTitle: req.body.jobTitle || "",
      fullName: req.body.fullName || "",
      email: req.body.email || "",
      phone: req.body.phone || "",
      coverMessage: message,
      message,
      resumeUrl: buildResumeUrl(req),
    });

    if (process.env.MAIL_USER) {
      try {
        await sendMail({
          to: process.env.CAREERS_RECIPIENT_EMAIL || process.env.MAIL_USER,
          subject: `New career application: ${application.jobTitle || "Blackmont role"}`,
          replyTo: application.email,
          attachments: buildResumeAttachment(req),
          html: `
            <h2>New Career Application</h2>
            <p><strong>Name:</strong> ${application.fullName}</p>
            <p><strong>Email:</strong> ${application.email}</p>
            <p><strong>Phone:</strong> ${application.phone || "-"}</p>
            <p><strong>Role:</strong> ${application.jobTitle || "-"}</p>
            <p><strong>Message:</strong></p>
            <p>${application.message || "-"}</p>
          `,
        });
      } catch (emailError) {
        console.error("Career application email failed:", emailError.message);
      }
    }

    res.status(201).json({
      success: true,
      message: "Career application submitted successfully",
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to submit career application",
      error: error.message,
    });
  }
}

module.exports = {
  submitCareerApplication,
};
