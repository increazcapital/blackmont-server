const express = require("express");
const router = express.Router();

const adminAuthMiddleware = require("../../middlewares/adminAuth.middleware");

const {
  getAdminContact,
  updateAdminContact,
} = require("../../controllers/admin/contact.admin.controller");

router.get("/", adminAuthMiddleware, getAdminContact);
router.patch("/", adminAuthMiddleware, updateAdminContact);

module.exports = router;
