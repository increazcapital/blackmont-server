const HomePriceDrivers = require("../../models/homePriceDrivers.model");

const defaultHomePriceDrivers = () => HomePriceDrivers.defaultData();

const normalizeCards = (cards = []) =>
  cards
    .map((card, index) => {
      const sortOrder = Number(card.sortOrder);

      return {
        icon: card.icon ?? "",
        title: card.title ?? "",
        description: card.description ?? "",
        sortOrder: Number.isFinite(sortOrder) ? sortOrder : index + 1,
        isActive: card.isActive !== false,
        _id: card._id,
      };
    })
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

const toResponseData = (data) => {
  const plain = data?.toObject ? data.toObject() : data;
  return {
    ...plain,
    cards: normalizeCards(plain.cards || []),
  };
};

const getAdminHomePriceDrivers = async (req, res) => {
  try {
    let data = await HomePriceDrivers.findOne();

    if (!data) {
      data = await HomePriceDrivers.create(defaultHomePriceDrivers());
    }

    res.status(200).json({
      success: true,
      message: "Home price drivers section fetched successfully",
      data: toResponseData(data),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch home price drivers section",
      error: error.message,
    });
  }
};

const updateHomePriceDrivers = async (req, res) => {
  try {
    const { eyebrow, title, description, isVisible, cards } = req.body;
    const updateData = {};

    if (eyebrow !== undefined) updateData.eyebrow = eyebrow;
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (isVisible !== undefined) updateData.isVisible = isVisible;
    if (cards !== undefined) {
      updateData.cards = Array.isArray(cards) ? normalizeCards(cards) : [];
    }

    const data = await HomePriceDrivers.findOneAndUpdate(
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
      message: "Home price drivers section updated successfully",
      data: toResponseData(data),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update home price drivers section",
      error: error.message,
    });
  }
};

module.exports = {
  getAdminHomePriceDrivers,
  updateHomePriceDrivers,
};
