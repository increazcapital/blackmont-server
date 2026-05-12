const Newsroom = require("../models/newsroom.model");
const { streamFromGridFS } = require("../utils/gridfs");

const DEFAULT_NEWSROOM = {
  sectionEyebrowLabel: "LATEST UPDATES",
  sectionHeading: "News and commentary with institutional clarity",
  sectionDescription:
    "Explore concise updates and perspective pieces shaped by Blackmont's stewardship-led view of physical gold and hard-asset governance.",
  disclaimerText: "",
  articles: [
    {
      categoryPrefix: "COMMENTARY 01",
      title: "The Role of Gold in Institutional Portfolios",
      excerpt:
        "A concise perspective on how physical bullion continues to serve as a strategic stabiliser within long-term capital frameworks.",
      slug: "the-role-of-gold-in-institutional-portfolios",
      readMoreLink: "/newsroom/the-role-of-gold-in-institutional-portfolios",
      isPublished: true,
      order: 1,
    },
    {
      categoryPrefix: "COMMENTARY 02",
      title: "Understanding Structured Bullion Custody",
      excerpt:
        "An overview of custody considerations, operational confidence, and institutional handling standards for physical assets.",
      slug: "understanding-structured-bullion-custody",
      readMoreLink: "/newsroom/understanding-structured-bullion-custody",
      isPublished: true,
      order: 2,
    },
    {
      categoryPrefix: "COMMENTARY 03",
      title: "Market Stability and Precious Metals",
      excerpt:
        "A high-level commentary on why hard assets continue to attract attention during periods of uncertainty and repricing.",
      slug: "market-stability-and-precious-metals",
      readMoreLink: "/newsroom/market-stability-and-precious-metals",
      isPublished: true,
      order: 3,
    },
  ],
  isActive: true,
};

const getOrCreateNewsroom = async () => {
  let data = await Newsroom.findOne();

  if (!data) {
    data = await Newsroom.create(DEFAULT_NEWSROOM);
  }

  return data;
};

const getArticleSortTime = (article) => {
  const dateTime = article.date ? new Date(article.date).getTime() : NaN;
  if (!Number.isNaN(dateTime)) return dateTime;

  const createdTime = article.createdAt ? new Date(article.createdAt).getTime() : NaN;
  if (!Number.isNaN(createdTime)) return createdTime;

  const updatedTime = article.updatedAt ? new Date(article.updatedAt).getTime() : NaN;
  if (!Number.isNaN(updatedTime)) return updatedTime;

  return 0;
};

const normalizePublicArticle = (article) => {
  const plainArticle = article.toObject ? article.toObject() : { ...article };
  const image = plainArticle.image || plainArticle.thumbnailUrl || "";
  const excerpt = plainArticle.excerpt || plainArticle.description || "";
  const content = plainArticle.content || plainArticle.body || excerpt;

  return {
    ...plainArticle,
    image,
    thumbnailUrl: plainArticle.thumbnailUrl || image,
    excerpt,
    description: plainArticle.description || excerpt,
    content,
    body: plainArticle.body || content,
  };
};

const getPublishedNewsroomData = (data) => {
  const responseData = data.toObject();

  responseData.articles = responseData.articles
    .filter((article) => article.isPublished)
    .map(normalizePublicArticle)
    .sort((a, b) => getArticleSortTime(b) - getArticleSortTime(a));

  return responseData;
};

const getNewsroom = async (req, res) => {
  try {
    const data = await getOrCreateNewsroom();

    if (!data.isActive) {
      return res.status(404).json({
        success: false,
        message: "Newsroom section is inactive",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Newsroom section fetched successfully",
      data: getPublishedNewsroomData(data),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch newsroom section",
      error: error.message,
    });
  }
};

const getNewsroomArticleBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const data = await getOrCreateNewsroom();

    if (!data.isActive) {
      return res.status(404).json({
        success: false,
        message: "Newsroom section is inactive",
        data: null,
      });
    }

    const article = data.articles.find((item) => item.slug === slug && item.isPublished);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Newsroom article not found",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Newsroom article fetched successfully",
      data: normalizePublicArticle(article),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch newsroom article",
      error: error.message,
    });
  }
};

const getNewsroomArticleById = async (req, res) => {
  try {
    const { articleId } = req.params;
    const data = await getOrCreateNewsroom();

    if (!data.isActive) {
      return res.status(404).json({
        success: false,
        message: "Newsroom section is inactive",
        data: null,
      });
    }

    const article = data.articles.id(articleId);

    if (!article || !article.isPublished) {
      return res.status(404).json({
        success: false,
        message: "Newsroom article not found",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Newsroom article fetched successfully",
      data: normalizePublicArticle(article),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch newsroom article",
      error: error.message,
    });
  }
};

const getNewsroomThumbnail = async (req, res) => {
  try {
    const { articleId } = req.params;
    const data = await getOrCreateNewsroom();
    const article = data.articles.id(articleId);

    if (!article || !article.gridfsFileId) {
      return res.status(404).json({
        success: false,
        message: "Thumbnail not found",
      });
    }

    const downloadName = (article.fileName || "thumbnail").trim()
      .replace(/[\r\n]/g, "")
      .replace(/[\\/:*?"<>|]/g, "_");

    return await streamFromGridFS(article.gridfsFileId, downloadName, res, false);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load thumbnail",
      error: error.message,
    });
  }
};

module.exports = {
  getNewsroom,
  getNewsroomArticleById,
  getNewsroomArticleBySlug,
  getNewsroomThumbnail,
};
