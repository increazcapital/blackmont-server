const express = require("express");
const router = express.Router();

const {
  getCareers,
  getCareerJobBySlug,
} = require("../../controllers/career.controller");
const { submitCareerApplication } = require("../../controllers/careerApplication.controller");
const uploadCareerResume = require("../../middlewares/uploadCareerResume.middleware");

const handleResumeUpload = (req, res, next) => {
  uploadCareerResume.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message || "Invalid resume upload",
        data: null,
      });
    }

    next();
  });
};

router.get("/careers", getCareers);
router.post("/careers/apply", handleResumeUpload, submitCareerApplication);
router.get("/careers/jobs/:slug", getCareerJobBySlug);

module.exports = router;
