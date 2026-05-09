const CareerApplication = require("../models/careerApplication.model");
const sendMail = require("../utils/sendMail");

function buildResumeAttachment(req) {
  if (!req.file?.buffer) return [];

  return [
    {
      filename: req.file.originalname || "resume",
      content: req.file.buffer,
      contentType: req.file.mimetype,
    },
  ];
}

async function submitCareerApplication(req, res) {
  try {
    const message = req.body.coverMessage || req.body.message || "";
    const application = new CareerApplication({
      jobId: req.body.jobId || "",
      jobTitle: req.body.jobTitle || "",
      fullName: req.body.fullName || "",
      email: req.body.email || "",
      phone: req.body.phone || "",
      coverMessage: message,
      message,
      resumeFileName: req.file?.originalname || "",
      resumeMimeType: req.file?.mimetype || "",
      resumeFileSize: req.file?.size || 0,
      resumeData: req.file?.buffer,
    });

    application.resumeUrl = req.file
      ? `/api/admin/careers/applications/${application._id}/resume`
      : "";

    await application.save();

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

    const responseData = application.toObject();
    delete responseData.resumeData;

    res.status(201).json({
      success: true,
      message: "Career application submitted successfully",
      data: responseData,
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
