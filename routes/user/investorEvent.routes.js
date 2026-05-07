const express = require("express");
const router = express.Router();
const {
  getInvestorEvents,
  getSingleInvestorEvent,
  viewInvestorEventPresentation
} = require("../../controllers/investorEvent.controller");

router.get("/events", getInvestorEvents);
router.get("/events/:id/presentation", viewInvestorEventPresentation);
router.get("/events/:id", getSingleInvestorEvent);

module.exports = router;
