const express = require("express");
const router = express.Router();

const {
  getPublishedInsights,
  getFeaturedInsights,
  getInsightBySlug,
  getInsightHeader,
  getInsightThumbnail,
} = require("../../controllers/insight.controller");

// GET insight thumbnail
router.get("/:id/thumbnail", getInsightThumbnail);

// GET insight header
router.get("/header", getInsightHeader);

// GET all published insights
router.get("/", getPublishedInsights);

// GET featured insights
router.get("/featured", getFeaturedInsights);

// GET single insight by slug
router.get("/:slug", getInsightBySlug);

module.exports = router;
