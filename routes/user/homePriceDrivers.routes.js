const express = require("express");
const router = express.Router();

const {
  getPublicHomePriceDrivers,
} = require("../../controllers/homePriceDrivers.controller");

router.get("/", getPublicHomePriceDrivers);

module.exports = router;
