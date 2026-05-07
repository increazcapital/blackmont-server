const Footer = require("../models/footer.model");

const SOCIAL_KEYS = ["linkedin", "twitter", "instagram", "facebook", "youtube"];
const normalizeFooterCardMode = (mode) => (mode === "logo" ? "logo" : "card");

const normalizeSocialLink = (value, fallback = { url: "", isVisible: true }) => {
  if (typeof value === "string") {
    return { url: value, isVisible: true };
  }

  if (value && typeof value === "object") {
    return {
      url: value.url ?? "",
      isVisible: value.isVisible !== false,
    };
  }

  return { ...fallback };
};

const normalizeFooter = (footer) => {
  const plain = footer?.toObject ? footer.toObject() : footer;
  const defaults = Footer.defaultData();

  return {
    ...defaults,
    ...plain,
    socialLinks: SOCIAL_KEYS.reduce((acc, key) => {
      acc[key] = normalizeSocialLink(
        plain?.socialLinks?.[key],
        defaults.socialLinks[key]
      );
      return acc;
    }, {}),
    contact: {
      ...defaults.contact,
      ...(plain?.contact || {}),
    },
    footerCard: {
      ...defaults.footerCard,
      ...(plain?.footerCard || {}),
      mode: normalizeFooterCardMode(plain?.footerCard?.mode),
    },
    isActive: plain?.isActive !== false,
  };
};

const getFooter = async (req, res) => {
  try {
    const footer = await Footer.findOne({ isActive: true });

    // If no footer exists, return default with empty social links
    if (!footer) {
      const defaultFooter = Footer.defaultData();

      return res.status(200).json({
        success: true,
        message: "Footer settings retrieved successfully",
        data: defaultFooter,
        footer: defaultFooter,
      });
    }

    const normalizedFooter = normalizeFooter(footer);

    res.status(200).json({
      success: true,
      message: "Footer settings retrieved successfully",
      data: normalizedFooter,
      footer: normalizedFooter,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch footer settings",
      error: error.message,
    });
  }
};

module.exports = {
  getFooter,
};
