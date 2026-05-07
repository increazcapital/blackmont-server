const mongoose = require("mongoose");

const DEFAULT_SOCIAL_LINKS = {
  linkedin: { url: "https://linkedin.com/company/blackmont-capital", isVisible: true },
  twitter: { url: "https://twitter.com/blackmont", isVisible: true },
  instagram: { url: "https://instagram.com/blackmontcapital", isVisible: true },
  facebook: { url: "https://facebook.com/blackmontcapital", isVisible: true },
  youtube: { url: "https://youtube.com/@blackmontcapital", isVisible: true },
};

const footerSchema = new mongoose.Schema(
  {
    socialLinks: {
      linkedin: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({ ...DEFAULT_SOCIAL_LINKS.linkedin }),
      },
      twitter: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({ ...DEFAULT_SOCIAL_LINKS.twitter }),
      },
      instagram: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({ ...DEFAULT_SOCIAL_LINKS.instagram }),
      },
      facebook: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({ ...DEFAULT_SOCIAL_LINKS.facebook }),
      },
      youtube: {
        type: mongoose.Schema.Types.Mixed,
        default: () => ({ ...DEFAULT_SOCIAL_LINKS.youtube }),
      },
    },
    contact: {
      email: {
        type: String,
        trim: true,
        default: "info@blackmontcap.com",
      },
      address: {
        type: String,
        trim: true,
        default:
          "Blackmont Capital Sdn Bhd B-09-03 , Jalan 19/1 3 Two Square, Petaling Jaya 46300 Selangor Malaysia",
      },
      phone: {
        type: String,
        trim: true,
        default: "",
      },
    },
    footerCard: {
      mode: {
        type: String,
        enum: ["logo", "card"],
        default: "card",
      },
      eyebrow: {
        type: String,
        trim: true,
        default: "BLACKMONT CAPITAL",
      },
      heading: {
        type: String,
        trim: true,
        default: "Institutional stewardship for modern hard-asset wealth.",
      },
      description: {
        type: String,
        trim: true,
        default: "Institutional wealth and precious metals stewardship.",
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Footer = mongoose.model("Footer", footerSchema);

Footer.defaultData = function () {
  return {
    socialLinks: Object.fromEntries(
      Object.entries(DEFAULT_SOCIAL_LINKS).map(([key, value]) => [key, { ...value }])
    ),
    contact: {
      email: "info@blackmontcap.com",
      address:
        "Blackmont Capital Sdn Bhd B-09-03 , Jalan 19/1 3 Two Square, Petaling Jaya 46300 Selangor Malaysia",
      phone: "",
    },
    footerCard: {
      mode: "card",
      eyebrow: "BLACKMONT CAPITAL",
      heading: "Institutional stewardship for modern hard-asset wealth.",
      description: "Institutional wealth and precious metals stewardship.",
    },
    isActive: true,
  };
};

module.exports = Footer;
