const express = require("express");
const router = express.Router();

const {
  getInvestorReports,
  getSingleInvestorReport,
  downloadInvestorReport,
} = require("../../controllers/investorReport.controller");

router.get("/reports", getInvestorReports);
router.get("/reports/:id/download", downloadInvestorReport);
router.get("/reports/:id", getSingleInvestorReport);

module.exports = router;
