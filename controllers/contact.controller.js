const Contact = require("../models/contact.model");

const normalizeRows = (rows = []) =>
  rows
    .filter((row) => row.isVisible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

const normalizeContactResponse = (data) => {
  const plain = data?.toObject ? data.toObject() : data;

  return {
    ...plain,
    contactDetails: {
      ...(plain.contactDetails || {}),
      rows: normalizeRows(plain.contactDetails?.rows || []),
    },
  };
};

const getPublicContact = async (req, res) => {
  try {
    let data = await Contact.findOne();

    if (!data) {
      data = await Contact.create(Contact.defaultData());
    }

    res.status(200).json({
      success: true,
      message: "Contact CMS fetched successfully",
      data: normalizeContactResponse(data),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch Contact CMS",
      error: error.message,
    });
  }
};

module.exports = {
  getPublicContact,
};
