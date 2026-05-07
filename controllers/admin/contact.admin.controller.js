const Contact = require("../../models/contact.model");

const defaultContactData = () => Contact.defaultData();

const normalizeRows = (rows = []) =>
  rows
    .map((row, index) => {
      const order = Number(row.order);

      return {
        label: row.label ?? "",
        value: row.value ?? "",
        clickable: row.clickable === true,
        href: row.href ?? "",
        order: Number.isFinite(order) ? order : index + 1,
        isVisible: row.isVisible !== false,
        _id: row._id,
      };
    })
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

const getOrCreateContact = async () => {
  let data = await Contact.findOne();

  if (!data) {
    data = await Contact.create(defaultContactData());
  }

  return data;
};

const getAdminContact = async (req, res) => {
  try {
    const data = await getOrCreateContact();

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

const updateAdminContact = async (req, res) => {
  try {
    const { contactDetails, contactForm } = req.body;
    const updateData = {};

    if (contactDetails !== undefined) {
      if (contactDetails.eyebrow !== undefined) {
        updateData["contactDetails.eyebrow"] = contactDetails.eyebrow;
      }
      if (contactDetails.heading !== undefined) {
        updateData["contactDetails.heading"] = contactDetails.heading;
      }
      if (contactDetails.rows !== undefined) {
        updateData["contactDetails.rows"] = Array.isArray(contactDetails.rows)
          ? normalizeRows(contactDetails.rows)
          : [];
      }
    }

    if (contactForm !== undefined) {
      [
        "heading",
        "description",
        "nameLabel",
        "namePlaceholder",
        "emailLabel",
        "emailPlaceholder",
        "messageLabel",
        "messagePlaceholder",
        "submitLabel",
        "belowNoteText",
        "belowNoteEmail",
        "recipientEmail",
        "successMessage",
      ].forEach((field) => {
        if (contactForm[field] !== undefined) {
          updateData[`contactForm.${field}`] = contactForm[field];
        }
      });

      if (contactForm.showBelowNote !== undefined) {
        updateData["contactForm.showBelowNote"] = contactForm.showBelowNote;
      }
      if (contactForm.isActive !== undefined) {
        updateData["contactForm.isActive"] = contactForm.isActive;
      }
    }

    if (!Object.keys(updateData).length) {
      const data = await getOrCreateContact();

      return res.status(200).json({
        success: true,
        message: "Contact CMS updated successfully",
        data: normalizeContactResponse(data),
      });
    }

    const data = await Contact.findOneAndUpdate(
      {},
      { $set: updateData },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Contact CMS updated successfully",
      data: normalizeContactResponse(data),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update Contact CMS",
      error: error.message,
    });
  }
};

module.exports = {
  getAdminContact,
  updateAdminContact,
};
