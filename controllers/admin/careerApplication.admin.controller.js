const CareerApplication = require("../../models/careerApplication.model");

const VALID_STATUSES = ["new", "reviewed", "shortlisted", "rejected"];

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

async function downloadCareerApplicationResume(req, res) {
  try {
    const application = await CareerApplication.findById(req.params.id).select(
      "+resumeData"
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Career application not found",
        data: null,
      });
    }

    if (!application.resumeData) {
      return res.status(404).json({
        success: false,
        message: "Resume file not found for this application",
        data: null,
      });
    }

    const filename = application.resumeFileName || "resume";
    const safeFilename = filename.replace(/["\r\n]/g, "");

    res.setHeader(
      "Content-Type",
      application.resumeMimeType || "application/octet-stream"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeFilename}"`
    );
    res.send(application.resumeData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to download career application resume",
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
  downloadCareerApplicationResume,
  updateCareerApplicationStatus,
  deleteCareerApplication,
};
