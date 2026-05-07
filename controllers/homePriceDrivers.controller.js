const HomePriceDrivers = require("../models/homePriceDrivers.model");

const normalizeCards = (cards = []) =>
  cards
    .filter((card) => card.isActive !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

const getPublicHomePriceDrivers = async (req, res) => {
  try {
    const data = await HomePriceDrivers.findOne();

    if (!data) {
      return res.status(200).json({
        success: true,
        message: "Home price drivers section fetched successfully",
        data: HomePriceDrivers.defaultData(),
      });
    }

    if (data.isVisible === false) {
      return res.status(404).json({
        success: false,
        message: "Home price drivers section not found",
        data: null,
      });
    }

    const responseData = data.toObject();
    responseData.cards = normalizeCards(responseData.cards || []);

    res.status(200).json({
      success: true,
      message: "Home price drivers section fetched successfully",
      data: responseData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch home price drivers section",
      error: error.message,
    });
  }
};

module.exports = {
  getPublicHomePriceDrivers,
};
