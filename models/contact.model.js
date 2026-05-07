const mongoose = require("mongoose");

const DEFAULT_CONTACT_DETAILS_ROWS = [
  {
    label: "PHONE NUMBER",
    value: "+60 3-2168 1234",
    clickable: true,
    href: "tel:+60321681234",
    order: 1,
    isVisible: true,
  },
  {
    label: "EMAIL",
    value: "info@blackmontcap.com",
    clickable: true,
    href: "mailto:info@blackmontcap.com",
    order: 2,
    isVisible: true,
  },
  {
    label: "ADDRESS",
    value:
      "Blackmont Capital Sdn Bhd B-09-03, Jalan 19/1 3 Two Square, Petaling Jaya 46300 Selangor Malaysia",
    clickable: false,
    href: "",
    order: 3,
    isVisible: true,
  },
];

const DEFAULT_CONTACT_DATA = {
  contactDetails: {
    eyebrow: "CONTACT DETAILS",
    heading: "Reach Blackmont",
    rows: DEFAULT_CONTACT_DETAILS_ROWS,
  },
  contactForm: {
    heading: "Contact Us",
    description: "Use this form to begin a confidential conversation with Blackmont.",
    nameLabel: "FULL NAME",
    namePlaceholder: "Enter your name",
    emailLabel: "EMAIL ADDRESS",
    emailPlaceholder: "Enter your email",
    messageLabel: "MESSAGE",
    messagePlaceholder: "Write your message",
    submitLabel: "SUBMIT REQUEST",
    belowNoteText: "Prefer direct communication? Reach us directly at",
    belowNoteEmail: "info@blackmontcap.com",
    showBelowNote: true,
    recipientEmail: "admin@blackmontcapital.com",
    successMessage:
      "Thank you for reaching out. A member of our team will respond within 24 hours.",
    isActive: true,
  },
};

const contactDetailRowSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      trim: true,
      default: "",
    },
    value: {
      type: String,
      trim: true,
      default: "",
    },
    clickable: {
      type: Boolean,
      default: false,
    },
    href: {
      type: String,
      trim: true,
      default: "",
    },
    order: {
      type: Number,
      default: 0,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

const contactSchema = new mongoose.Schema(
  {
    contactDetails: {
      eyebrow: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactDetails.eyebrow,
      },
      heading: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactDetails.heading,
      },
      rows: {
        type: [contactDetailRowSchema],
        default: () => DEFAULT_CONTACT_DETAILS_ROWS.map((row) => ({ ...row })),
      },
    },
    contactForm: {
      heading: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.heading,
      },
      description: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.description,
      },
      nameLabel: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.nameLabel,
      },
      namePlaceholder: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.namePlaceholder,
      },
      emailLabel: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.emailLabel,
      },
      emailPlaceholder: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.emailPlaceholder,
      },
      messageLabel: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.messageLabel,
      },
      messagePlaceholder: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.messagePlaceholder,
      },
      submitLabel: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.submitLabel,
      },
      belowNoteText: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.belowNoteText,
      },
      belowNoteEmail: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.belowNoteEmail,
      },
      showBelowNote: {
        type: Boolean,
        default: DEFAULT_CONTACT_DATA.contactForm.showBelowNote,
      },
      recipientEmail: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.recipientEmail,
      },
      successMessage: {
        type: String,
        trim: true,
        default: DEFAULT_CONTACT_DATA.contactForm.successMessage,
      },
      isActive: {
        type: Boolean,
        default: true,
      },
    },
  },
  { timestamps: true }
);

contactSchema.statics.defaultData = function () {
  return {
    contactDetails: {
      ...DEFAULT_CONTACT_DATA.contactDetails,
      rows: DEFAULT_CONTACT_DETAILS_ROWS.map((row) => ({ ...row })),
    },
    contactForm: {
      ...DEFAULT_CONTACT_DATA.contactForm,
    },
  };
};

module.exports = mongoose.model("Contact", contactSchema);
