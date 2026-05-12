const express = require("express");
const router = express.Router();

const {
  getNewsroom,
  getNewsroomArticleById,
  getNewsroomArticleBySlug,
  getNewsroomThumbnail,
} = require("../../controllers/user/newsroom.controller");

router.get("/newsroom", getNewsroom);
router.get("/newsroom/articles/:articleId", getNewsroomArticleById);
router.get("/newsroom/articles/:articleId/thumbnail", getNewsroomThumbnail);
router.get("/newsroom/:slug", getNewsroomArticleBySlug);

module.exports = router;
