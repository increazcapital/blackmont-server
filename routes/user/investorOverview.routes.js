const express = require("express");
const router = express.Router();

const { getInvestorOverview, downloadFrameworkCardFile } = require("../../controllers/investorOverview.controller");

router.get("/overview", getInvestorOverview);
router.get("/overview/cards/:cardId/download", downloadFrameworkCardFile);

module.exports = router;
