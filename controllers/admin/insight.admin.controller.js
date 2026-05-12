const Insight = require("../../models/insight.model");
const InsightHeader = require("../../models/insightHeader.model");
const { uploadToGridFS, deleteFromGridFS } = require("../../utils/gridfs");
const path = require("path");

const normalizeInsightHeader = (header) => {
  const data = header?.toObject ? header.toObject() : header;
  const eyebrow =
    data?.eyebrowLabel || data?.sectionEyebrowLabel || "Insights & Commentary";

  return {
    ...data,
    eyebrowLabel: eyebrow,
    sectionEyebrowLabel: data?.sectionEyebrowLabel || eyebrow,
  };
};

// Helper: Seed default articles if database is empty
const seedDefaultArticles = async () => {
  const count = await Insight.countDocuments();

  if (count === 0) {
    const defaultArticles = [
      {
        title: "Why Gold Continues to Matter in Modern Wealth Preservation",
        slug: "why-gold-continues-to-matter-in-modern-wealth-preservation",
        categoryTag: "MARKET INSIGHT",
        date: "April 2026",
        readTime: "5 min read",
        excerpt:
          "Gold remains one of the few globally recognised assets that can support portfolio resilience during periods of inflation, currency volatility, and geopolitical uncertainty.",
        readMoreLink:
          "/insights/why-gold-continues-to-matter-in-modern-wealth-preservation",
        isFeatured: true,
        isPublished: true,
        order: 1,
      },
      {
        title:
          "The Role of Secure Custody in Professional Precious Metals Stewardship",
        slug: "the-role-of-secure-custody-in-professional-precious-metals-stewardship",
        categoryTag: "STRATEGY",
        date: "April 2026",
        readTime: "4 min read",
        excerpt:
          "Institutional-grade custody, verification, and reporting processes help preserve asset integrity and strengthen confidence in long-term physical gold holdings.",
        readMoreLink:
          "/insights/the-role-of-secure-custody-in-professional-precious-metals-stewardship",
        isFeatured: true,
        isPublished: true,
        order: 2,
      },
      {
        title:
          "Physical Gold in Diversified Portfolios: A Strategic Perspective",
        slug: "physical-gold-in-diversified-portfolios-a-strategic-perspective",
        categoryTag: "ADVISORY",
        date: "April 2026",
        readTime: "6 min read",
        excerpt:
          "From family offices to institutional investors, physical gold can serve a strategic role alongside broader asset allocation and preservation objectives.",
        readMoreLink:
          "/insights/physical-gold-in-diversified-portfolios-a-strategic-perspective",
        isFeatured: true,
        isPublished: true,
        order: 3,
      },
    ];

    await Insight.insertMany(defaultArticles);
  }
};

// GET all insights (admin)
const getAllInsightsAdmin = async (req, res) => {
  try {
    // Seed default articles if needed
    await seedDefaultArticles();

    const { published, featured } = req.query;
    const filter = {};

    if (published !== undefined) {
      filter.isPublished = published === "true";
    }

    if (featured !== undefined) {
      filter.isFeatured = featured === "true";
    }

    const insights = await Insight.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .exec();

    res.status(200).json({
      success: true,
      message: "Insights fetched successfully",
      data: insights,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch insights",
      error: error.message,
    });
  }
};

// GET single insight (admin)
const getSingleInsightAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const insight = await Insight.findById(id);

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: "Insight not found",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Insight fetched successfully",
      data: insight,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch insight",
      error: error.message,
    });
  }
};

// CREATE insight
const createInsight = async (req, res) => {
  try {
    const {
      title,
      slug,
      categoryTag,
      date,
      readTime,
      excerpt,
      readMoreLink,
      isFeatured,
      isPublished,
      order,
    } = req.body;

    // Validate required fields
    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    if (!excerpt) {
      return res.status(400).json({
        success: false,
        message: "Excerpt is required",
      });
    }

    const insightData = {
      title,
      categoryTag,
      date,
      readTime,
      excerpt,
      isFeatured: isFeatured === "true" || isFeatured === true,
      isPublished: isPublished === "true" || isPublished === true,
      order: order ? parseInt(order) : 0,
    };

    // Add slug if provided, else it will be generated in pre-save
    if (slug) {
      insightData.slug = slug;
    }

    // Add readMoreLink if provided
    if (readMoreLink) {
      insightData.readMoreLink = readMoreLink;
    }

    // Handle thumbnail upload
    if (req.file) {
      const gridfsFileId = await uploadToGridFS(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        { category: "insight-thumbnail" }
      );
      
      // Store the GridFS details
      insightData.gridfsFileId = gridfsFileId;
      insightData.fileMimeType = req.file.mimetype;
      insightData.fileName = req.file.originalname;
    }

    const insight = await Insight.create(insightData);

    // Construct thumbnailUrl for the response
    if (insight.gridfsFileId) {
      insight.thumbnailUrl = `${req.protocol}://${req.get("host")}/api/insights/${insight._id}/thumbnail`;
      await insight.save();
    }

    res.status(201).json({
      success: true,
      message: "Insight created successfully",
      data: insight,
    });
  } catch (error) {
    // No longer need to delete file manually, but if we did we'd use GridFS
    // However, the GridFS upload already succeeded, so we might have an orphaned file.
    // Clean it up if possible:
    if (req.file && req.file.buffer) {
      // It's in memory, GridFS may or may not have succeeded before the crash.
      // Not much we can do safely without the file ID here.
    }

    res.status(500).json({
      success: false,
      message: "Failed to create insight",
      error: error.message,
    });
  }
};

// UPDATE insight
const updateInsight = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      categoryTag,
      date,
      readTime,
      excerpt,
      readMoreLink,
      isFeatured,
      isPublished,
      order,
    } = req.body;

    const insight = await Insight.findById(id);

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: "Insight not found",
        data: null,
      });
    }

    // Update fields
    if (title !== undefined) insight.title = title;
    if (slug !== undefined) insight.slug = slug;
    if (categoryTag !== undefined) insight.categoryTag = categoryTag;
    if (date !== undefined) insight.date = date;
    if (readTime !== undefined) insight.readTime = readTime;
    if (excerpt !== undefined) insight.excerpt = excerpt;
    if (readMoreLink !== undefined) insight.readMoreLink = readMoreLink;
    if (isFeatured !== undefined)
      insight.isFeatured = isFeatured === "true" || isFeatured === true;
    if (isPublished !== undefined)
      insight.isPublished = isPublished === "true" || isPublished === true;
    if (order !== undefined) insight.order = parseInt(order);

    // Handle new thumbnail
    if (req.file) {
      // Delete old thumbnail if exists
      if (insight.gridfsFileId) {
        await deleteFromGridFS(insight.gridfsFileId);
      }

      const gridfsFileId = await uploadToGridFS(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        { category: "insight-thumbnail" }
      );
      
      insight.gridfsFileId = gridfsFileId;
      insight.fileMimeType = req.file.mimetype;
      insight.fileName = req.file.originalname;
      insight.thumbnailUrl = `${req.protocol}://${req.get("host")}/api/insights/${insight._id}/thumbnail`;
    }

    const updatedInsight = await insight.save();

    res.status(200).json({
      success: true,
      message: "Insight updated successfully",
      data: updatedInsight,
    });
  } catch (error) {
    // In memory storage, no temp file to delete
    console.error("Failed to update insight:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update insight",
      error: error.message,
    });
  }
};

// DELETE insight
const deleteInsight = async (req, res) => {
  try {
    const { id } = req.params;

    const insight = await Insight.findById(id);

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: "Insight not found",
        data: null,
      });
    }

    // Delete thumbnail if exists
    if (insight.gridfsFileId) {
      await deleteFromGridFS(insight.gridfsFileId);
    }

    await Insight.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Insight deleted successfully",
      data: null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete insight",
      error: error.message,
    });
  }
};

// TOGGLE featured
const toggleFeaturedInsight = async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body;

    if (isFeatured === undefined) {
      return res.status(400).json({
        success: false,
        message: "isFeatured field is required",
      });
    }

    const insight = await Insight.findByIdAndUpdate(
      id,
      { isFeatured: isFeatured === "true" || isFeatured === true },
      { new: true, runValidators: true }
    );

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: "Insight not found",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Insight featured status updated successfully",
      data: insight,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to toggle featured status",
      error: error.message,
    });
  }
};

// TOGGLE published
const togglePublishedInsight = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    if (isPublished === undefined) {
      return res.status(400).json({
        success: false,
        message: "isPublished field is required",
      });
    }

    const insight = await Insight.findByIdAndUpdate(
      id,
      { isPublished: isPublished === "true" || isPublished === true },
      { new: true, runValidators: true }
    );

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: "Insight not found",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: "Insight published status updated successfully",
      data: insight,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to toggle published status",
      error: error.message,
    });
  }
};

// GET insight header (admin)
const getInsightHeaderAdmin = async (req, res) => {
  try {
    let header = await InsightHeader.findOne();

    // Create default header if none exists
    if (!header) {
      header = await InsightHeader.create({
        sectionEyebrowLabel: "Insights & Commentary",
        eyebrowLabel: "Insights & Commentary",
        sectionHeading: "Blackmont Journal",
        sectionDescription:
          "Perspectives on physical gold, wealth preservation, custody, and strategic asset stewardship.",
        isActive: true,
      });
    }

    res.status(200).json({
      success: true,
      message: "Insight header fetched successfully",
      data: normalizeInsightHeader(header),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch insight header",
      error: error.message,
    });
  }
};

// PATCH insight header (admin)
const updateInsightHeader = async (req, res) => {
  try {
    const {
      sectionEyebrowLabel,
      eyebrowLabel,
      sectionHeading,
      sectionDescription,
      isActive,
    } = req.body;
    const nextEyebrowLabel =
      eyebrowLabel !== undefined ? eyebrowLabel : sectionEyebrowLabel;

    let header = await InsightHeader.findOne();

    // Create default header if none exists
    if (!header) {
      header = await InsightHeader.create({
        sectionEyebrowLabel:
          nextEyebrowLabel || "Insights & Commentary",
        eyebrowLabel: nextEyebrowLabel || "Insights & Commentary",
        sectionHeading: sectionHeading || "Blackmont Journal",
        sectionDescription:
          sectionDescription ||
          "Perspectives on physical gold, wealth preservation, custody, and strategic asset stewardship.",
        isActive: isActive !== undefined ? isActive : true,
      });
    } else {
      // Update only provided fields
      if (nextEyebrowLabel !== undefined) {
        header.sectionEyebrowLabel = nextEyebrowLabel;
        header.eyebrowLabel = nextEyebrowLabel;
      }
      if (sectionHeading !== undefined)
        header.sectionHeading = sectionHeading;
      if (sectionDescription !== undefined)
        header.sectionDescription = sectionDescription;
      if (isActive !== undefined) header.isActive = isActive;

      await header.save();
    }

    res.status(200).json({
      success: true,
      message: "Insight header updated successfully",
      data: normalizeInsightHeader(header),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update insight header",
      error: error.message,
    });
  }
};

module.exports = {
  getAllInsightsAdmin,
  getSingleInsightAdmin,
  createInsight,
  updateInsight,
  deleteInsight,
  toggleFeaturedInsight,
  togglePublishedInsight,
  getInsightHeaderAdmin,
  updateInsightHeader,
};
