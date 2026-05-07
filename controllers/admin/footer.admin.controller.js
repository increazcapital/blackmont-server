const Footer = require("../../models/footer.model");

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

const getOrCreateFooter = async () => {
  let footer = await Footer.findOne();

  if (!footer) {
    footer = await Footer.create(Footer.defaultData());
  }

  return normalizeFooter(footer);
};

const getFooter = async (req, res) => {
  try {
    const footer = await getOrCreateFooter();

    res.status(200).json({
      success: true,
      message: "Footer settings retrieved successfully",
      data: footer,
      footer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch footer settings",
      error: error.message,
    });
  }
};

const updateFooter = async (req, res) => {
  try {
    const { socialLinks, contact, footerCard, isActive } = req.body;
    const updateData = {};

    if (socialLinks !== undefined) {
      SOCIAL_KEYS.forEach((key) => {
        if (socialLinks[key] !== undefined) {
          updateData[`socialLinks.${key}`] = normalizeSocialLink(socialLinks[key]);
        }
      });
    }

    if (contact !== undefined) {
      if (contact.email !== undefined) updateData["contact.email"] = contact.email;
      if (contact.address !== undefined) updateData["contact.address"] = contact.address;
      if (contact.phone !== undefined) updateData["contact.phone"] = contact.phone;
    }
    if (footerCard !== undefined) {
      if (footerCard.mode !== undefined) {
        updateData["footerCard.mode"] = normalizeFooterCardMode(footerCard.mode);
      }

      if (footerCard.eyebrow !== undefined) {
        updateData["footerCard.eyebrow"] = footerCard.eyebrow;
      }

      if (footerCard.heading !== undefined) {
        updateData["footerCard.heading"] = footerCard.heading;
      }

      if (footerCard.description !== undefined) {
        updateData["footerCard.description"] = footerCard.description;
      }
    }

    if (isActive !== undefined) updateData.isActive = isActive;

    if (!Object.keys(updateData).length) {
      const footer = await getOrCreateFooter();

      return res.status(200).json({
        success: true,
        message: "Footer settings updated successfully",
        data: footer,
        footer,
      });
    }

    const footer = await Footer.findOneAndUpdate(
      {},
      { $set: updateData },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    const normalizedFooter = normalizeFooter(footer);

    res.status(200).json({
      success: true,
      message: "Footer settings updated successfully",
      data: normalizedFooter,
      footer: normalizedFooter,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update footer settings",
      error: error.message,
    });
  }
};

module.exports = {
  getFooter,
  updateFooter,
  updateSocialLinks: updateFooter,
};
