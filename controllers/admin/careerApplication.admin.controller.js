const CareerApplication = require("../../models/careerApplication.model");
const fs = require("fs");
const path = require("path");

const VALID_STATUSES = ["new", "reviewed", "shortlisted", "rejected"];
const resumeUploadDir = path.join(__dirname, "../../uploads/career-resumes");

function deleteResumeFile(resumeUrl = "") {
  if (!resumeUrl) return;

  const filename = path.basename(resumeUrl);
  const filePath = path.resolve(resumeUploadDir, filename);
  const uploadRoot = path.resolve(resumeUploadDir);

  if (!filePath.startsWith(uploadRoot + path.sep)) return;

  fs.unlink(filePath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Failed to delete career resume:", error.message);
    }
  });
}

async function getCareerApplications(req, res) {
  try {
    const applications = await CareerApplication.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Career applications fetched successfully",
      data: applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch career applications",
      error: error.message,
    });
  }
}

async function updateCareerApplicationStatus(req, res) {
  try {
    const { status } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
        data: null,
      });
    }

    const application = await CareerApplication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Career application not found",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Career application status updated successfully",
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update career application status",
      error: error.message,
    });
  }
}

async function deleteCareerApplication(req, res) {
  try {
    const application = await CareerApplication.findByIdAndDelete(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Career application not found",
        data: null,
      });
    }

    deleteResumeFile(application.resumeUrl);

    res.status(200).json({
      success: true,
      message: "Career application deleted successfully",
      data: application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete career application",
      error: error.message,
    });
  }
}

module.exports = {
  getCareerApplications,
  updateCareerApplicationStatus,
  deleteCareerApplication,
};
