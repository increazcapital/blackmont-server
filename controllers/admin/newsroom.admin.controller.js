const Newsroom = require("../../models/newsroom.model");
const { uploadToGridFS, deleteFromGridFS } = require("../../utils/gridfs");
const path = require("path");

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

const slugify = (value) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const parseBoolean = (value, defaultValue = true) => {
  if (value === undefined) return defaultValue;
  return value === true || value === "true";
};

const parseOrder = (value, defaultValue = 0) => {
  if (value === undefined || value === "") return defaultValue;
  return parseInt(value, 10);
};

const normalizeArticleFields = (payload = {}) => {
  const excerpt = payload.excerpt ?? payload.description;
  const content = payload.content ?? payload.body ?? excerpt;

  return {
    title: payload.title,
    categoryPrefix: payload.categoryPrefix,
    date: payload.date,
    excerpt,
    description: payload.description ?? excerpt,
    content,
    body: payload.body ?? content,
    readMoreLink: payload.readMoreLink,
    slug: payload.slug,
    isPublished: payload.isPublished,
    order: payload.order,
  };
};

const sortArticles = (data) => {
  if (data?.articles) {
    data.articles.sort((a, b) => {
      const orderDifference = (a.order || 0) - (b.order || 0);
      if (orderDifference !== 0) return orderDifference;

      const aCreatedAt = a.createdAt
        ? new Date(a.createdAt).getTime()
        : a._id?.getTimestamp?.().getTime?.() || 0;
      const bCreatedAt = b.createdAt
        ? new Date(b.createdAt).getTime()
        : b._id?.getTimestamp?.().getTime?.() || 0;

      return bCreatedAt - aCreatedAt;
    });
  }

  return data;
};

const getUploadedImageUrl = (req, articleId) => {
  return `${req.protocol}://${req.get("host")}/api/insights/newsroom/articles/${articleId}/thumbnail`;
};

const deleteUploadedFile = async (gridfsFileId) => {
  if (!gridfsFileId) return;
  try {
    await deleteFromGridFS(gridfsFileId);
  } catch (error) {
    console.error("Failed to delete newsroom image from gridfs:", error);
  }
};

const getOrCreateNewsroom = async () => {
  let data = await Newsroom.findOne();

  if (!data) {
    data = await Newsroom.create(DEFAULT_NEWSROOM);
  }

  return sortArticles(data);
};

const getNewsroomAdmin = async (req, res) => {
  try {
    const data = await getOrCreateNewsroom();

    res.status(200).json({
      success: true,
      message: "Newsroom section fetched successfully",
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch newsroom section",
      error: error.message,
    });
  }
};

const upsertNewsroomHeader = async (req, res) => {
  try {
    const {
      sectionEyebrowLabel,
      sectionHeading,
      sectionDescription,
      disclaimerText,
      isActive,
    } = req.body;

    const data = await getOrCreateNewsroom();

    if (sectionEyebrowLabel !== undefined) {
      data.sectionEyebrowLabel = sectionEyebrowLabel;
    }
    if (sectionHeading !== undefined) data.sectionHeading = sectionHeading;
    if (sectionDescription !== undefined) {
      data.sectionDescription = sectionDescription;
    }
    if (disclaimerText !== undefined) data.disclaimerText = disclaimerText;
    if (isActive !== undefined) data.isActive = parseBoolean(isActive);

    await data.save();
    sortArticles(data);

    res.status(200).json({
      success: true,
      message: "Newsroom header updated successfully",
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update newsroom header",
      error: error.message,
    });
  }
};

const addNewsroomArticle = async (req, res) => {
  try {
    const articleFields = normalizeArticleFields(req.body);
    const {
      title,
      categoryPrefix,
      date,
      excerpt,
      description,
      content,
      body,
      readMoreLink,
      slug,
      isPublished,
      order,
    } = articleFields;

    if (!title || !excerpt) {
      return res.status(400).json({
        success: false,
        message: "Title and excerpt/description are required",
      });
    }

    const data = await getOrCreateNewsroom();
    const articleSlug = slug ? slugify(slug) : slugify(title);
    let gridfsFileId = "";
    let fileMimeType = "";
    let fileName = "";

    if (req.file) {
      gridfsFileId = await uploadToGridFS(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        { category: "newsroom-thumbnail" }
      );
      fileMimeType = req.file.mimetype;
      fileName = req.file.originalname;
    }

    const newArticle = {
      gridfsFileId,
      fileMimeType,
      fileName,
      title,
      categoryPrefix: categoryPrefix || "",
      date: date || "",
      excerpt,
      description,
      content,
      body,
      readMoreLink: readMoreLink || `/newsroom/${articleSlug}`,
      slug: articleSlug,
      isPublished: parseBoolean(isPublished),
      order: parseOrder(order, data.articles.length + 1),
    };

    data.articles.push(newArticle);
    
    // Set URLs using the new article's ID
    const addedArticle = data.articles[data.articles.length - 1];
    if (gridfsFileId) {
      const uploadedImageUrl = getUploadedImageUrl(req, addedArticle._id);
      addedArticle.thumbnailUrl = uploadedImageUrl;
      addedArticle.image = uploadedImageUrl;
    }

    await data.save();
    sortArticles(data);

    res.status(201).json({
      success: true,
      message: "Newsroom article added successfully",
      data,
    });
  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Failed to add newsroom article",
      error: error.message,
    });
  }
};

const updateNewsroomArticle = async (req, res) => {
  try {
    const articleId = req.params.articleId || req.params.id;
    const {
      title,
      categoryPrefix,
      date,
      excerpt,
      description,
      content,
      body,
      readMoreLink,
      slug,
      isPublished,
      order,
    } = normalizeArticleFields(req.body);

    const data = await getOrCreateNewsroom();
    const article = data.articles.id(articleId);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Newsroom article not found",
        data: null,
      });
    }

    const previousSlug = article.slug;

    if (title !== undefined) article.title = title;
    if (categoryPrefix !== undefined) article.categoryPrefix = categoryPrefix;
    if (date !== undefined) article.date = date;
    if (excerpt !== undefined) article.excerpt = excerpt;
    if (description !== undefined) article.description = description;
    if (content !== undefined) article.content = content;
    if (body !== undefined) article.body = body;
    if (isPublished !== undefined) {
      article.isPublished = parseBoolean(isPublished);
    }
    if (order !== undefined) article.order = parseOrder(order);

    if (slug !== undefined && slug !== "") {
      article.slug = slugify(slug);
    } else if (!article.slug && article.title) {
      article.slug = slugify(article.title);
    }

    if (readMoreLink !== undefined) {
      article.readMoreLink = readMoreLink;
    } else if (!article.readMoreLink || article.slug !== previousSlug) {
      article.readMoreLink = `/newsroom/${article.slug}`;
    }

    if (req.file) {
      if (article.gridfsFileId) {
        await deleteUploadedFile(article.gridfsFileId);
      }
      const gridfsFileId = await uploadToGridFS(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        { category: "newsroom-thumbnail" }
      );
      article.gridfsFileId = gridfsFileId;
      article.fileMimeType = req.file.mimetype;
      article.fileName = req.file.originalname;

      const uploadedImageUrl = getUploadedImageUrl(req, article._id);
      article.thumbnailUrl = uploadedImageUrl;
      article.image = uploadedImageUrl;
    }

    await data.save();
    sortArticles(data);

    res.status(200).json({
      success: true,
      message: "Newsroom article updated successfully",
      data,
    });
  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Failed to update newsroom article",
      error: error.message,
    });
  }
};

const deleteNewsroomArticle = async (req, res) => {
  try {
    const articleId = req.params.articleId || req.params.id;

    const data = await getOrCreateNewsroom();
    const article = data.articles.id(articleId);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Newsroom article not found",
        data: null,
      });
    }

    if (article.gridfsFileId) {
      await deleteUploadedFile(article.gridfsFileId);
    }
    article.deleteOne();

    await data.save();
    sortArticles(data);

    res.status(200).json({
      success: true,
      message: "Newsroom article deleted successfully",
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete newsroom article",
      error: error.message,
    });
  }
};

const toggleNewsroomArticlePublished = async (req, res) => {
  try {
    const articleId = req.params.articleId || req.params.id;
    const { isPublished } = req.body;

    if (isPublished === undefined) {
      return res.status(400).json({
        success: false,
        message: "isPublished field is required",
      });
    }

    const data = await getOrCreateNewsroom();
    const article = data.articles.id(articleId);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Newsroom article not found",
        data: null,
      });
    }

    article.isPublished = parseBoolean(isPublished);

    await data.save();
    sortArticles(data);

    res.status(200).json({
      success: true,
      message: "Newsroom article published status updated successfully",
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update newsroom article published status",
      error: error.message,
    });
  }
};

module.exports = {
  getNewsroomAdmin,
  upsertNewsroomHeader,
  addNewsroomArticle,
  updateNewsroomArticle,
  deleteNewsroomArticle,
  toggleNewsroomArticlePublished,
};
