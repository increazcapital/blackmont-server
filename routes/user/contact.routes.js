const express = require("express");
const router = express.Router();

const { getPublicContact } = require("../../controllers/contact.controller");

router.get("/", getPublicContact);

module.exports = router;
