const express = require("express");
const router = express.Router();

const verifyAdminToken = require("../../middlewares/adminAuth.middleware");
const upload = require("../../middlewares/uploadNewsroomImage.middleware");

const {
  getNewsroomAdmin,
  upsertNewsroomHeader,
  addNewsroomArticle,
  updateNewsroomArticle,
  deleteNewsroomArticle,
  toggleNewsroomArticlePublished,
} = require("../../controllers/admin/newsroom.admin.controller");

router.get("/newsroom", verifyAdminToken, getNewsroomAdmin);
router.patch("/newsroom", verifyAdminToken, upsertNewsroomHeader);
router.post("/newsroom", verifyAdminToken, upload.single("image"), addNewsroomArticle);
router.patch(
  "/newsroom/:id",
  verifyAdminToken,
  upload.single("image"),
  updateNewsroomArticle
);
router.delete("/newsroom/:id", verifyAdminToken, deleteNewsroomArticle);
router.patch(
  "/newsroom/:id/published",
  verifyAdminToken,
  toggleNewsroomArticlePublished
);
router.post(
  "/newsroom/articles",
  verifyAdminToken,
  upload.single("image"),
  addNewsroomArticle
);
router.patch(
  "/newsroom/articles/:articleId",
  verifyAdminToken,
  upload.single("image"),
  updateNewsroomArticle
);
router.delete(
  "/newsroom/articles/:articleId",
  verifyAdminToken,
  deleteNewsroomArticle
);
router.patch(
  "/newsroom/articles/:articleId/published",
  verifyAdminToken,
  toggleNewsroomArticlePublished
);

module.exports = router;
