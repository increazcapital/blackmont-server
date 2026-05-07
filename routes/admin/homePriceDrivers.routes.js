const express = require("express");
const router = express.Router();

const adminAuthMiddleware = require("../../middlewares/adminAuth.middleware");

const {
  getAdminHomePriceDrivers,
  updateHomePriceDrivers,
} = require("../../controllers/admin/homePriceDrivers.admin.controller");

router.get("/", adminAuthMiddleware, getAdminHomePriceDrivers);
router.patch("/", adminAuthMiddleware, updateHomePriceDrivers);

module.exports = router;
